<?php

namespace App\Services\Budget;

use App\Exceptions\BudgetRuleViolation;
use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\Transaction;
use App\Support\Money;

class BudgetRecommendationService
{
    private const HISTORY_PERIOD_LIMIT = 3;

    private const PRIORITY_MULTIPLIER = 2;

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

        $priorPeriods = BudgetPeriod::query()
            ->where('user_id', $period->user_id)
            ->where('status', BudgetPeriod::STATUS_COMPLETED)
            ->whereDate('end_date', '<', $period->start_date->toDateString())
            ->orderByDesc('end_date')
            ->limit(self::HISTORY_PERIOD_LIMIT)
            ->get();

        $historicalTotals = array_fill_keys($selectedIds, 0);
        $historicalTransactionCount = 0;

        foreach ($priorPeriods as $priorPeriod) {
            $transactions = Transaction::query()
                ->where('user_id', $period->user_id)
                ->whereHas('category', fn ($query) => $query->where('type', Category::TYPE_EXPENSE))
                ->whereIn('category_id', $selectedIds)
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
        $weights = [];
        $metadata = [];

        if ($usesHistory) {
            $averages = [];

            foreach ($historicalTotals as $categoryId => $totalCents) {
                $averages[$categoryId] = intdiv($totalCents, $historyPeriodCount);
            }

            $positiveAverages = array_values(array_filter(
                $averages,
                static fn (int $average): bool => $average > 0,
            ));
            $fallbackAverage = $positiveAverages !== []
                ? max(1, intdiv(array_sum($positiveAverages), count($positiveAverages)))
                : 1;

            foreach ($categories as $category) {
                $categoryId = $category->id;
                $priority = array_key_exists($categoryId, $priorityLookup);
                $hasOwnHistory = ($averages[$categoryId] ?? 0) > 0;
                $weight = $hasOwnHistory ? $averages[$categoryId] : $fallbackAverage;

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
            foreach ($categories as $category) {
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

        $totalCents = Money::toCents((string) $period->initial_amount);
        $shares = Money::allocateByWeights($totalCents, $weights);

        $items = [];
        $recommendedTotalCents = 0;

        foreach ($categories as $category) {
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

        return [
            'budget_period_id' => $period->id,
            'initial_amount' => Money::fromCents($totalCents),
            'total_recommended' => Money::fromCents($recommendedTotalCents),
            'unallocated_amount' => Money::fromCents(max(0, $totalCents - $recommendedTotalCents)),
            'data_source' => $usesHistory ? 'historical' : 'estimate',
            'history_period_count' => $historyPeriodCount,
            'categories' => $items,
        ];
    }
}
