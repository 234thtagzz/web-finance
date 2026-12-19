<?php

namespace App\Services\Budget;

use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\Transaction;
use App\Support\Money;

class BudgetMonitoringService
{
    public const STATUS_SAFE = 'safe';

    public const STATUS_NEAR_LIMIT = 'near_limit';

    public const STATUS_EXCEEDED = 'exceeded';

    public const STATUS_UNALLOCATED = 'unallocated';

    /**
     * @return array<string, mixed>
     */
    public function summary(BudgetPeriod $period): array
    {
        $period->loadMissing('budgets.category');

        $transactions = Transaction::query()
            ->where('user_id', $period->user_id)
            ->whereDate('date', '>=', $period->start_date->toDateString())
            ->whereDate('date', '<=', $period->end_date->toDateString())
            ->with('category')
            ->get(['id', 'category_id', 'amount', 'date']);

        $incomeCents = 0;
        $expenseCents = 0;
        $actualByCategory = [];
        $expenseCategories = [];
        $dailyExpenseCents = [];

        foreach ($transactions as $transaction) {
            $amountCents = Money::toCents((string) $transaction->amount);
            $category = $transaction->category;
            $categoryId = (int) $transaction->category_id;

            if ($category->type === Category::TYPE_INCOME) {
                $incomeCents += $amountCents;

                continue;
            }

            $expenseCents += $amountCents;
            $actualByCategory[$categoryId] = ($actualByCategory[$categoryId] ?? 0) + $amountCents;
            $expenseCategories[$categoryId] = $category;
            $dateKey = $transaction->date->toDateString();
            $dailyExpenseCents[$dateKey] = ($dailyExpenseCents[$dateKey] ?? 0) + $amountCents;
        }

        $budgetsByCategory = $period->budgets->keyBy('category_id');

        foreach ($budgetsByCategory as $categoryId => $budget) {
            if ($budget->category !== null && ! isset($expenseCategories[$categoryId])) {
                $expenseCategories[$categoryId] = $budget->category;
            }
        }

        ksort($expenseCategories);

        $initialCents = Money::toCents((string) $period->initial_amount);
        $availableFundsCents = $initialCents + $incomeCents;
        $remainingFundsCents = $availableFundsCents - $expenseCents;
        $totalPlannedCents = 0;
        $reservedRemainingCents = 0;
        $statusCounts = [
            self::STATUS_SAFE => 0,
            self::STATUS_NEAR_LIMIT => 0,
            self::STATUS_EXCEEDED => 0,
            self::STATUS_UNALLOCATED => 0,
        ];
        $items = [];
        $alerts = [];

        foreach ($expenseCategories as $categoryId => $category) {
            $budget = $budgetsByCategory->get($categoryId);
            $plannedCents = $budget !== null ? Money::toCents((string) $budget->planned_amount) : 0;
            $actualCents = $actualByCategory[$categoryId] ?? 0;
            $remainingCents = $plannedCents - $actualCents;
            $utilization = $plannedCents > 0
                ? Money::percentage($actualCents, $plannedCents)
                : null;
            $threshold = $budget !== null ? (string) $budget->alert_threshold : null;
            $status = $this->resolveStatus($budget !== null, $plannedCents, $actualCents, $utilization, $threshold);

            if ($budget !== null) {
                $totalPlannedCents += $plannedCents;
                $reservedRemainingCents += max(0, $remainingCents);
            }

            $statusCounts[$status] += 1;

            $item = [
                'category_id' => $categoryId,
                'category_name' => $category->name,
                'has_budget' => $budget !== null,
                'planned_amount' => Money::fromCents($plannedCents),
                'actual_amount' => Money::fromCents($actualCents),
                'remaining_amount' => Money::fromCents($remainingCents),
                'utilization_percentage' => $utilization,
                'alert_threshold' => $threshold !== null ? Money::normalize($threshold) : null,
                'status' => $status,
            ];
            $items[] = $item;

            if ($status === self::STATUS_EXCEEDED) {
                $alerts[] = [
                    'category_id' => $categoryId,
                    'category_name' => $category->name,
                    'status' => $status,
                    'message' => "Pengeluaran kategori {$category->name} melebihi batas anggaran.",
                    'utilization_percentage' => $utilization,
                ];
            } elseif ($status === self::STATUS_NEAR_LIMIT) {
                $alerts[] = [
                    'category_id' => $categoryId,
                    'category_name' => $category->name,
                    'status' => $status,
                    'message' => "Pengeluaran kategori {$category->name} sudah mencapai {$utilization}% dari anggaran.",
                    'utilization_percentage' => $utilization,
                ];
            } elseif ($status === self::STATUS_UNALLOCATED && $actualCents > 0) {
                $alerts[] = [
                    'category_id' => $categoryId,
                    'category_name' => $category->name,
                    'status' => $status,
                    'message' => "Ada pengeluaran kategori {$category->name} tanpa alokasi anggaran.",
                    'utilization_percentage' => null,
                ];
            }
        }

        $remainingDays = $this->remainingDays($period);
        $reservedForPlansCents = $reservedRemainingCents;
        $freeFundsCents = $remainingFundsCents - $reservedForPlansCents;
        $spendablePoolCents = min(
            $remainingFundsCents,
            max($freeFundsCents, $reservedForPlansCents),
        );
        $dailyLimitCents = $remainingDays > 0 && $remainingFundsCents > 0
            ? intdiv(max(0, $spendablePoolCents), $remainingDays)
            : 0;

        $dailyStatus = 'available';

        if ($remainingDays === 0) {
            $dailyStatus = 'period_ended';
        } elseif ($remainingFundsCents < 0) {
            $dailyStatus = 'deficit';
        } elseif ($remainingFundsCents === 0) {
            $dailyStatus = 'no_funds';
        }

        return [
            'initial_amount' => Money::fromCents($initialCents),
            'actual_income' => Money::fromCents($incomeCents),
            'available_funds' => Money::fromCents($availableFundsCents),
            'total_planned_expenses' => Money::fromCents($totalPlannedCents),
            'total_actual_expenses' => Money::fromCents($expenseCents),
            'remaining_funds' => Money::fromCents($remainingFundsCents),
            'unallocated_funds' => Money::fromCents($availableFundsCents - $totalPlannedCents),
            'remaining_planned_budget' => Money::fromCents($reservedRemainingCents),
            'budget_utilization_percentage' => Money::percentage($expenseCents, $totalPlannedCents),
            'remaining_days' => $remainingDays,
            'daily_spending_limit' => Money::fromCents($dailyLimitCents),
            'daily_spending_status' => $dailyStatus,
            'status_counts' => $statusCounts,
            'categories' => $items,
            'daily_spending' => $this->dailySpendingSeries($period, $dailyExpenseCents),
            'alerts' => $alerts,
        ];
    }

    /**
     * @param  array<string, int>  $dailyExpenseCents
     * @return array<int, array{date: string, amount: string, cumulative_amount: string}>
     */
    private function dailySpendingSeries(BudgetPeriod $period, array $dailyExpenseCents): array
    {
        $series = [];
        $cumulativeCents = 0;
        $cursor = $period->start_date->copy()->startOfDay();
        $endDate = $period->end_date->copy()->startOfDay();

        while ($cursor->lte($endDate)) {
            $date = $cursor->toDateString();
            $amountCents = $dailyExpenseCents[$date] ?? 0;
            $cumulativeCents += $amountCents;

            $series[] = [
                'date' => $date,
                'amount' => Money::fromCents($amountCents),
                'cumulative_amount' => Money::fromCents($cumulativeCents),
            ];

            $cursor->addDay();
        }

        return $series;
    }

    private function resolveStatus(
        bool $hasBudget,
        int $plannedCents,
        int $actualCents,
        ?string $utilization,
        ?string $threshold,
    ): string {
        if (! $hasBudget) {
            return self::STATUS_UNALLOCATED;
        }

        if ($plannedCents === 0) {
            return $actualCents > 0 ? self::STATUS_EXCEEDED : self::STATUS_UNALLOCATED;
        }

        if ($actualCents > $plannedCents) {
            return self::STATUS_EXCEEDED;
        }

        if ($utilization !== null && $threshold !== null
            && Money::toCents($utilization) >= Money::toCents($threshold)) {
            return self::STATUS_NEAR_LIMIT;
        }

        return self::STATUS_SAFE;
    }

    private function remainingDays(BudgetPeriod $period): int
    {
        $today = now()->startOfDay();
        $startDate = $period->start_date->copy()->startOfDay();
        $endDate = $period->end_date->copy()->startOfDay();
        $effectiveStart = $today->lt($startDate) ? $startDate : $today;

        if ($effectiveStart->gt($endDate)) {
            return 0;
        }

        return (int) $effectiveStart->diffInDays($endDate) + 1;
    }
}
