<?php

namespace App\Services\Budget;

use App\Exceptions\BudgetRuleViolation;
use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\Transaction;
use App\Support\Money;
use Illuminate\Support\Collection;
use InvalidArgumentException;

class BudgetRecommendationService
{
    private const HISTORY_PERIOD_LIMIT = 3;

    private const PRIORITY_MULTIPLIER = 2;

    public function __construct(private readonly BudgetRecommendationAiClient $aiClient) {}

    /**
     * @param  array<int, int>  $categoryIds
     * @param  array<int, int>  $priorityCategoryIds
     * @return array<string, mixed>
     */
    public function recommend(BudgetPeriod $period, array $categoryIds, array $priorityCategoryIds): array
    {
        if (! $period->isDraft()) {
            throw new BudgetRuleViolation(
                'PERIOD_NOT_DRAFT',
                'Rekomendasi hanya tersedia untuk periode berstatus draf.',
                ['status' => ['Rekomendasi tidak dapat dihitung untuk periode ini.']],
            );
        }

        $selectedIds = array_values(array_unique(array_map('intval', $categoryIds)));
        sort($selectedIds);
        $priorityLookup = array_flip(array_map('intval', $priorityCategoryIds));

        $categories = Category::query()
            ->where('user_id', $period->user_id)
            ->where('type', Category::TYPE_EXPENSE)
            ->whereIn('id', $selectedIds)
            ->orderBy('id')
            ->get();

        if ($categories->count() !== count($selectedIds)) {
            throw new BudgetRuleViolation(
                'CATEGORY_NOT_ELIGIBLE',
                'Kategori yang dipilih harus kategori pengeluaran milikmu.',
                ['category_ids' => ['Terdapat kategori yang tidak valid atau bukan milikmu.']],
            );
        }

        $existingAllocations = $this->getExistingAllocations($period);
        $allocatedCents = array_sum($existingAllocations);
        $totalCents = Money::toCents((string) $period->initial_amount);
        $remainingCents = $totalCents - $allocatedCents;

        if ($remainingCents <= 0) {
            throw new BudgetRuleViolation(
                'NO_REMAINING_FUNDS',
                'Tidak ada dana tersisa untuk dialokasikan. Semua dana awal periode sudah terpakai.',
                ['initial_amount' => ['Semua dana awal periode sudah dialokasikan.']],
            );
        }

        // Kategori yang sudah dialokasi tidak perlu direkomendasikan ulang.
        $unallocatedIds = array_diff($selectedIds, array_keys($existingAllocations));
        $unallocatedCategories = $categories->filter(fn (Category $category): bool => in_array($category->id, $unallocatedIds, true),
        );

        if ($unallocatedCategories->isEmpty()) {
            throw new BudgetRuleViolation(
                'NO_UNALLOCATED_CATEGORIES',
                'Semua kategori yang dipilih sudah memiliki alokasi pada periode ini.',
                ['category_ids' => ['Pilih kategori yang belum dialokasikan atau tambahkan dana tersisa.']],
            );
        }

        $priorPeriods = BudgetPeriod::query()
            ->where('user_id', $period->user_id)
            ->where('status', BudgetPeriod::STATUS_COMPLETED)
            ->whereDate('end_date', '<', $period->start_date->toDateString())
            ->orderByDesc('end_date')
            ->limit(self::HISTORY_PERIOD_LIMIT)
            ->get();

        $historicalTotals = array_fill_keys($unallocatedIds, 0);
        $historicalTransactionCount = 0;

        foreach ($priorPeriods as $priorPeriod) {
            $transactions = Transaction::query()
                ->where('user_id', $period->user_id)
                ->whereHas('category', fn ($query) => $query->where('type', Category::TYPE_EXPENSE))
                ->whereIn('category_id', $unallocatedIds)
                ->whereDate('date', '>=', $priorPeriod->start_date->toDateString())
                ->whereDate('date', '<=', $priorPeriod->end_date->toDateString())
                ->get(['category_id', 'amount']);

            foreach ($transactions as $transaction) {
                $categoryId = (int) $transaction->category_id;

                if (array_key_exists($categoryId, $historicalTotals)) {
                    $historicalTotals[$categoryId] += Money::toCents((string) $transaction->amount);
                    $historicalTransactionCount += 1;
                }
            }
        }

        $historyPeriodCount = $priorPeriods->count();
        $usesHistory = $historyPeriodCount > 0 && $historicalTransactionCount > 0;
        $historicalAverages = [];

        foreach ($historicalTotals as $categoryId => $totalCentsForCategory) {
            $historicalAverages[$categoryId] = $historyPeriodCount > 0
                ? intdiv($totalCentsForCategory, $historyPeriodCount)
                : 0;
        }

        $aiRecommendation = $this->buildAiRecommendation(
            $period,
            $unallocatedCategories,
            $categories,
            $priorityLookup,
            $historicalTotals,
            $historicalAverages,
            $historyPeriodCount,
            $remainingCents,
            $existingAllocations,
            $totalCents,
        );

        if ($aiRecommendation !== null) {
            return $aiRecommendation;
        }

        return $this->buildDeterministicRecommendation(
            $period,
            $unallocatedCategories,
            $categories,
            $priorityLookup,
            $historicalAverages,
            $usesHistory,
            $historyPeriodCount,
            $remainingCents,
            $existingAllocations,
            $totalCents,
        );
    }

    /**
     * @return array<int, int> category_id => allocated_cents
     */
    private function getExistingAllocations(BudgetPeriod $period): array
    {
        $allocations = [];

        foreach ($period->budgets as $budget) {
            $allocations[(int) $budget->category_id] = Money::toCents((string) $budget->planned_amount);
        }

        return $allocations;
    }

    /**
     * @param  Collection<int, Category>  $categories
     * @param  array<int, int>  $priorityLookup
     * @param  array<int, int>  $historicalTotals
     * @param  array<int, int>  $historicalAverages
     * @param  array<int, int>  $existingAllocations
     * @return array<string, mixed>|null
     */
    private function buildAiRecommendation(
        BudgetPeriod $period,
        Collection $unallocatedCategories,
        Collection $allCategories,
        array $priorityLookup,
        array $historicalTotals,
        array $historicalAverages,
        int $historyPeriodCount,
        int $remainingCents,
        array $existingAllocations,
        int $totalCents,
    ): ?array {
        if (! $this->aiClient->isConfigured()) {
            return null;
        }

        $context = [
            'period' => [
                'start_date' => $period->start_date->toDateString(),
                'end_date' => $period->end_date->toDateString(),
                'initial_amount' => Money::fromCents($totalCents),
                'allocated_amount' => Money::fromCents(array_sum($existingAllocations)),
                'remaining_amount' => Money::fromCents($remainingCents),
            ],
            'history_period_count' => $historyPeriodCount,
            'already_allocated_categories' => array_map(
                fn (int $categoryId, int $amountCents): array => [
                    'category_id' => $categoryId,
                    'category_name' => $allCategories->firstWhere('id', $categoryId)?->name ?? '',
                    'allocated_amount' => Money::fromCents($amountCents),
                ],
                array_keys($existingAllocations),
                array_values($existingAllocations),
            ),
            'categories' => $unallocatedCategories->map(fn (Category $category): array => [
                'category_id' => $category->id,
                'name' => $category->name,
                'priority' => array_key_exists($category->id, $priorityLookup),
                'historical_average_amount' => Money::fromCents($historicalAverages[$category->id] ?? 0),
                'historical_total_amount' => Money::fromCents($historicalTotals[$category->id] ?? 0),
            ])->values()->all(),
        ];

        $response = $this->aiClient->recommend($context);

        if ($response === null) {
            return null;
        }

        return $this->interpretAiResponse(
            $response,
            $period,
            $unallocatedCategories,
            $allCategories,
            $priorityLookup,
            $remainingCents,
            $existingAllocations,
            $totalCents,
            $historyPeriodCount,
        );
    }

    /**
     * @param  array<string, mixed>  $response
     * @param  Collection<int, Category>  $categories
     * @param  array<int, int>  $priorityLookup
     * @param  array<int, int>  $existingAllocations
     * @return array<string, mixed>|null
     */
    private function interpretAiResponse(
        array $response,
        BudgetPeriod $period,
        Collection $categories,
        Collection $allCategories,
        array $priorityLookup,
        int $remainingCents,
        array $existingAllocations,
        int $totalCents,
        int $historyPeriodCount,
    ): ?array {
        $rawItems = $response['categories'] ?? null;

        if (! is_array($rawItems) || count($rawItems) !== $categories->count()) {
            return null;
        }

        $amounts = [];
        $details = [];

        foreach ($rawItems as $rawItem) {
            if (! is_array($rawItem)) {
                return null;
            }

            $categoryId = $rawItem['category_id'] ?? null;

            if (is_string($categoryId) && ctype_digit($categoryId)) {
                $categoryId = (int) $categoryId;
            }

            if (! is_int($categoryId) || ! $categories->contains('id', $categoryId) || array_key_exists($categoryId, $amounts)) {
                return null;
            }

            $rawAmount = $rawItem['recommended_amount'] ?? null;

            if (is_int($rawAmount)) {
                $rawAmount = (string) $rawAmount;
            }

            if (! is_string($rawAmount)) {
                return null;
            }

            try {
                $amountCents = Money::toCents(trim($rawAmount));
            } catch (InvalidArgumentException) {
                return null;
            }

            if ($amountCents < 0 || $amountCents > $remainingCents) {
                return null;
            }

            $reason = $rawItem['reason'] ?? $rawItem['recommendation_reason'] ?? '';

            if (! is_string($reason)) {
                return null;
            }

            $reason = trim($reason);

            if ($reason === '') {
                $reason = 'Dianalisis oleh AI berdasarkan data anggaran dan riwayat pengeluaran.';
            }

            $confidence = $rawItem['confidence'] ?? 'medium';

            if (! is_string($confidence)) {
                return null;
            }

            $confidence = strtolower(trim($confidence));

            if (! in_array($confidence, ['high', 'medium', 'low'], true)) {
                $confidence = 'medium';
            }

            $amounts[$categoryId] = $amountCents;
            $details[$categoryId] = [
                'reason' => mb_substr($reason, 0, 1000),
                'confidence' => $confidence,
            ];
        }

        $sumCents = array_sum($amounts);

        if ($sumCents <= 0) {
            return null;
        }

        if ($sumCents > $remainingCents) {
            $amounts = Money::allocateByWeights($remainingCents, $amounts);
        }

        $summary = $response['summary'] ?? null;

        if ($summary !== null && ! is_string($summary)) {
            return null;
        }

        $summary = is_string($summary) ? mb_substr(trim($summary), 0, 1000) : '';
        $items = [];
        $recommendedTotalCents = 0;

        foreach ($categories as $category) {
            $recommendedCents = $amounts[$category->id] ?? 0;
            $recommendedTotalCents += $recommendedCents;

            $items[] = [
                'category_id' => $category->id,
                'category_name' => $category->name,
                'recommended_amount' => Money::fromCents($recommendedCents),
                'recommendation_reason' => $details[$category->id]['reason'],
                'priority' => array_key_exists($category->id, $priorityLookup),
                'data_source' => 'ai',
                'confidence' => $details[$category->id]['confidence'],
            ];
        }

        $allocatedTotalCents = array_sum($existingAllocations);
        $unallocatedRemainingCents = max(0, $remainingCents - $recommendedTotalCents);

        return [
            'budget_period_id' => $period->id,
            'initial_amount' => Money::fromCents($totalCents),
            'allocated_amount' => Money::fromCents($allocatedTotalCents),
            'remaining_amount' => Money::fromCents($remainingCents),
            'total_recommended' => Money::fromCents($recommendedTotalCents),
            'unallocated_amount' => Money::fromCents($unallocatedRemainingCents),
            'data_source' => 'ai',
            'history_period_count' => $historyPeriodCount,
            'summary' => $summary !== '' ? $summary : null,
            'already_allocated_categories' => array_map(
                fn (int $categoryId, int $amountCents): array => [
                    'category_id' => $categoryId,
                    'category_name' => $allCategories->firstWhere('id', $categoryId)?->name ?? '',
                    'planned_amount' => Money::fromCents($amountCents),
                ],
                array_keys($existingAllocations),
                array_values($existingAllocations),
            ),
            'categories' => $items,
        ];
    }

    /**
     * @param  Collection<int, Category>  $unallocatedCategories
     * @param  Collection<int, Category>  $allCategories
     * @param  array<int, int>  $priorityLookup
     * @param  array<int, int>  $historicalAverages
     * @param  array<int, int>  $existingAllocations
     * @return array<string, mixed>
     */
    private function buildDeterministicRecommendation(
        BudgetPeriod $period,
        Collection $unallocatedCategories,
        Collection $allCategories,
        array $priorityLookup,
        array $historicalAverages,
        bool $usesHistory,
        int $historyPeriodCount,
        int $remainingCents,
        array $existingAllocations,
        int $totalCents,
    ): array {
        $weights = [];
        $metadata = [];

        if ($usesHistory) {
            $positiveAverages = array_values(array_filter(
                $historicalAverages,
                static fn (int $average): bool => $average > 0,
            ));
            $fallbackAverage = $positiveAverages !== []
                ? max(1, intdiv(array_sum($positiveAverages), count($positiveAverages)))
                : 1;

            foreach ($unallocatedCategories as $category) {
                $categoryId = $category->id;
                $priority = array_key_exists($categoryId, $priorityLookup);
                $hasOwnHistory = ($historicalAverages[$categoryId] ?? 0) > 0;
                $weight = $hasOwnHistory ? $historicalAverages[$categoryId] : $fallbackAverage;

                if ($priority) {
                    $weight *= self::PRIORITY_MULTIPLIER;
                }

                $weights[$categoryId] = max(1, $weight);
                $metadata[$categoryId] = [
                    'priority' => $priority,
                    'data_source' => $hasOwnHistory ? 'historical' : 'estimate',
                    'confidence' => $hasOwnHistory ? 'medium' : 'low',
                    'reason' => $hasOwnHistory
                        ? ($priority
                            ? "Berdasarkan rata-rata pengeluaran {$historyPeriodCount} periode selesai terakhir, dengan prioritas lebih tinggi."
                            : "Berdasarkan rata-rata pengeluaran {$historyPeriodCount} periode selesai terakhir.")
                        : ($priority
                            ? 'Belum ada riwayat pengeluaran kategori ini; dialokasikan setara kategori lain dengan prioritas lebih tinggi.'
                            : 'Belum ada riwayat pengeluaran kategori ini; dialokasikan setara rata-rata kategori lain.'),
                ];
            }
        } else {
            foreach ($unallocatedCategories as $category) {
                $priority = array_key_exists($category->id, $priorityLookup);
                $weights[$category->id] = $priority ? self::PRIORITY_MULTIPLIER : 1;
                $metadata[$category->id] = [
                    'priority' => $priority,
                    'data_source' => 'estimate',
                    'confidence' => 'low',
                    'reason' => $priority
                        ? 'Estimasi awal tanpa riwayat yang cukup: kategori prioritas mendapat porsi dua kali lipat.'
                        : 'Estimasi awal tanpa riwayat yang cukup: alokasi dibagi merata.',
                ];
            }
        }

        $shares = Money::allocateByWeights($remainingCents, $weights);
        $items = [];
        $recommendedTotalCents = 0;

        foreach ($unallocatedCategories as $category) {
            $recommendedCents = $shares[$category->id] ?? 0;
            $recommendedTotalCents += $recommendedCents;

            $items[] = [
                'category_id' => $category->id,
                'category_name' => $category->name,
                'recommended_amount' => Money::fromCents($recommendedCents),
                'recommendation_reason' => $metadata[$category->id]['reason'],
                'priority' => $metadata[$category->id]['priority'],
                'data_source' => $metadata[$category->id]['data_source'],
                'confidence' => $metadata[$category->id]['confidence'],
            ];
        }

        $allocatedTotalCents = array_sum($existingAllocations);
        $unallocatedRemainingCents = max(0, $remainingCents - $recommendedTotalCents);

        return [
            'budget_period_id' => $period->id,
            'initial_amount' => Money::fromCents($totalCents),
            'allocated_amount' => Money::fromCents($allocatedTotalCents),
            'remaining_amount' => Money::fromCents($remainingCents),
            'total_recommended' => Money::fromCents($recommendedTotalCents),
            'unallocated_amount' => Money::fromCents($unallocatedRemainingCents),
            'data_source' => $usesHistory ? 'historical' : 'estimate',
            'history_period_count' => $historyPeriodCount,
            'summary' => null,
            'already_allocated_categories' => array_map(
                fn (int $categoryId, int $amountCents): array => [
                    'category_id' => $categoryId,
                    'category_name' => $allCategories->firstWhere('id', $categoryId)?->name ?? '',
                    'planned_amount' => Money::fromCents($amountCents),
                ],
                array_keys($existingAllocations),
                array_values($existingAllocations),
            ),
            'categories' => $items,
        ];
    }
}
