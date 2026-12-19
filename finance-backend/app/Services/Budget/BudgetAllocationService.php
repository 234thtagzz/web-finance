<?php

namespace App\Services\Budget;

use App\Exceptions\BudgetRuleViolation;
use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Models\BudgetRevision;
use App\Models\Category;
use App\Support\Money;
use Illuminate\Support\Facades\DB;

class BudgetAllocationService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(BudgetPeriod $period, array $data): Budget
    {
        return DB::transaction(function () use ($period, $data): Budget {
            $fresh = $this->lockPeriod($period);
            $this->assertMutable($fresh);

            $category = Category::query()
                ->where('user_id', $fresh->user_id)
                ->find($data['category_id'] ?? 0);

            if (! $category) {
                throw new BudgetRuleViolation(
                    'CATEGORY_NOT_FOUND',
                    'Kategori tidak ditemukan.',
                    ['category_id' => ['Kategori tidak ditemukan milikmu.']],
                );
            }

            if ($category->type !== Category::TYPE_EXPENSE) {
                throw new BudgetRuleViolation(
                    'CATEGORY_NOT_EXPENSE',
                    'Hanya kategori pengeluaran yang dapat dianggarkan.',
                    ['category_id' => ['Kategori pemasukan tidak dapat dianggarkan.']],
                );
            }

            $duplicateExists = $fresh->budgets()->where('category_id', $category->id)->exists();

            if ($duplicateExists) {
                throw new BudgetRuleViolation(
                    'DUPLICATE_BUDGET_CATEGORY',
                    'Kategori ini sudah memiliki alokasi pada periode tersebut.',
                    ['category_id' => ['Kategori sudah dianggarkan pada periode ini.']],
                );
            }

            $plannedAmount = Money::normalize((string) $data['planned_amount']);
            $threshold = Money::normalize((string) ($data['alert_threshold'] ?? '80'));
            $this->assertWithinFunds($fresh, $plannedAmount, null);

            $budget = $fresh->budgets()->create([
                'category_id' => $category->id,
                'planned_amount' => $plannedAmount,
                'alert_threshold' => $threshold,
            ]);

            if ($this->tracksRevisions($fresh)) {
                $this->recordRevision(
                    $fresh,
                    $budget,
                    BudgetRevision::ACTION_CREATED,
                    null,
                    (string) $budget->planned_amount,
                    null,
                    (string) $budget->alert_threshold,
                );
            } else {
                $this->invalidateDraftApproval($fresh);
            }

            return $budget->load('category');
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(BudgetPeriod $period, Budget $budget, array $data): Budget
    {
        return DB::transaction(function () use ($period, $budget, $data): Budget {
            $fresh = $this->lockPeriod($period);
            $this->assertMutable($fresh);

            $freshBudget = Budget::query()
                ->where('budget_period_id', $fresh->id)
                ->whereKey($budget->id)
                ->lockForUpdate()
                ->firstOrFail();

            $plannedBefore = (string) $freshBudget->planned_amount;
            $thresholdBefore = (string) $freshBudget->alert_threshold;

            $plannedAfter = array_key_exists('planned_amount', $data)
                ? Money::normalize((string) $data['planned_amount'])
                : $plannedBefore;
            $thresholdAfter = array_key_exists('alert_threshold', $data)
                ? Money::normalize((string) $data['alert_threshold'])
                : $thresholdBefore;

            $this->assertWithinFunds($fresh, $plannedAfter, $freshBudget->id);

            $changed = $plannedAfter !== $plannedBefore || $thresholdAfter !== $thresholdBefore;

            if (! $changed) {
                return $freshBudget->load('category');
            }

            $freshBudget->update([
                'planned_amount' => $plannedAfter,
                'alert_threshold' => $thresholdAfter,
            ]);

            if ($this->tracksRevisions($fresh)) {
                $this->recordRevision(
                    $fresh,
                    $freshBudget,
                    BudgetRevision::ACTION_UPDATED,
                    $plannedBefore,
                    $plannedAfter,
                    $thresholdBefore,
                    $thresholdAfter,
                );
            } else {
                $this->invalidateDraftApproval($fresh);
            }

            return $freshBudget->fresh('category');
        });
    }

    public function delete(BudgetPeriod $period, Budget $budget): void
    {
        DB::transaction(function () use ($period, $budget): void {
            $fresh = $this->lockPeriod($period);
            $this->assertMutable($fresh);

            $freshBudget = Budget::query()
                ->where('budget_period_id', $fresh->id)
                ->whereKey($budget->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($this->tracksRevisions($fresh)) {
                $this->recordRevision(
                    $fresh,
                    $freshBudget,
                    BudgetRevision::ACTION_DELETED,
                    (string) $freshBudget->planned_amount,
                    null,
                    (string) $freshBudget->alert_threshold,
                    null,
                );
            } else {
                $this->invalidateDraftApproval($fresh);
            }

            $freshBudget->delete();
        });
    }

    private function lockPeriod(BudgetPeriod $period): BudgetPeriod
    {
        return BudgetPeriod::query()->whereKey($period->id)->lockForUpdate()->firstOrFail();
    }

    private function assertMutable(BudgetPeriod $period): void
    {
        if ($period->isCompleted()) {
            throw new BudgetRuleViolation(
                'PERIOD_COMPLETED',
                'Periode yang sudah selesai bersifat read-only dan tidak dapat diubah anggarannya.',
                ['status' => ['Periode selesai tidak dapat diubah.']],
            );
        }
    }

    private function tracksRevisions(BudgetPeriod $period): bool
    {
        return $period->isActive();
    }

    private function invalidateDraftApproval(BudgetPeriod $period): void
    {
        if ($period->isDraft() && $period->approved_at !== null) {
            $period->forceFill(['approved_at' => null])->save();
        }
    }

    private function assertWithinFunds(BudgetPeriod $period, string $plannedAmount, ?int $ignoreBudgetId): void
    {
        $totalPlanned = $period->budgets()
            ->when($ignoreBudgetId !== null, fn ($query) => $query->where('id', '!=', $ignoreBudgetId))
            ->pluck('planned_amount')
            ->sum(fn ($amount): int => Money::toCents((string) $amount));

        $candidateTotal = $totalPlanned + Money::toCents($plannedAmount);

        if ($candidateTotal > Money::toCents((string) $period->initial_amount)) {
            throw new BudgetRuleViolation(
                'ALLOCATION_LIMIT_EXCEEDED',
                'Total alokasi anggaran tidak boleh melebihi dana awal periode.',
                ['planned_amount' => ['Total rencana melebihi dana awal periode.']],
            );
        }
    }

    private function recordRevision(
        BudgetPeriod $period,
        Budget $budget,
        string $action,
        ?string $plannedBefore = null,
        ?string $plannedAfter = null,
        ?string $thresholdBefore = null,
        ?string $thresholdAfter = null,
    ): void {
        $categoryName = $budget->category()->value('name') ?? 'Kategori';

        $period->revisions()->create([
            'budget_id' => $budget->id,
            'user_id' => $period->user_id,
            'category_id' => $budget->category_id,
            'category_name' => $categoryName,
            'action' => $action,
            'planned_amount_before' => $plannedBefore,
            'planned_amount_after' => $plannedAfter,
            'alert_threshold_before' => $thresholdBefore,
            'alert_threshold_after' => $thresholdAfter,
        ]);
    }
}
