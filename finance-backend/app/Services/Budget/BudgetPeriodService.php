<?php

namespace App\Services\Budget;

use App\Exceptions\BudgetRuleViolation;
use App\Models\BudgetPeriod;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Money;
use Illuminate\Support\Facades\DB;

class BudgetPeriodService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(User $user, array $data): BudgetPeriod
    {
        return DB::transaction(function () use ($user, $data): BudgetPeriod {
            User::query()->whereKey($user->id)->lockForUpdate()->first();
            $this->assertNoOverlap(
                $user->id,
                (string) $data['start_date'],
                (string) $data['end_date'],
            );

            return $user->budgetPeriods()->create([
                'name' => $data['name'],
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
                'initial_amount' => Money::normalize((string) $data['initial_amount']),
                'status' => BudgetPeriod::STATUS_DRAFT,
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(BudgetPeriod $period, array $data): BudgetPeriod
    {
        return DB::transaction(function () use ($period, $data): BudgetPeriod {
            $fresh = $this->lockPeriod($period);

            if (! $fresh->isDraft()) {
                throw new BudgetRuleViolation(
                    'PERIOD_NOT_EDITABLE',
                    'Hanya periode berstatus draf yang dapat diubah.',
                    ['status' => ['Periode yang sudah aktif atau selesai tidak dapat diubah.']],
                );
            }

            $this->assertNoOverlap(
                $fresh->user_id,
                (string) $data['start_date'],
                (string) $data['end_date'],
                $fresh->id,
            );

            $fresh->update([
                'name' => $data['name'],
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
                'initial_amount' => Money::normalize((string) $data['initial_amount']),
            ]);

            return $fresh->fresh();
        });
    }

    public function delete(BudgetPeriod $period): void
    {
        DB::transaction(function () use ($period): void {
            $fresh = $this->lockPeriod($period);

            if (! $fresh->isDraft()) {
                throw new BudgetRuleViolation(
                    'PERIOD_NOT_DELETABLE',
                    'Hanya periode berstatus draf yang dapat dihapus.',
                    ['status' => ['Periode aktif dan riwayat periode selesai tidak dapat dihapus.']],
                );
            }

            $hasTransactions = Transaction::query()
                ->where('user_id', $fresh->user_id)
                ->whereDate('date', '>=', $fresh->start_date->toDateString())
                ->whereDate('date', '<=', $fresh->end_date->toDateString())
                ->exists();

            if ($hasTransactions) {
                throw new BudgetRuleViolation(
                    'PERIOD_HAS_TRANSACTIONS',
                    'Periode tidak dapat dihapus karena sudah memiliki transaksi pada rentang tanggalnya.',
                    ['period' => ['Hapus atau pindahkan transaksi terkait terlebih dahulu.']],
                );
            }

            $fresh->delete();
        });
    }

    public function approve(BudgetPeriod $period): BudgetPeriod
    {
        return DB::transaction(function () use ($period): BudgetPeriod {
            $fresh = $this->lockPeriod($period);

            if (! $fresh->isDraft()) {
                throw new BudgetRuleViolation(
                    'PERIOD_NOT_DRAFT',
                    'Hanya periode berstatus draf yang dapat disetujui.',
                    ['status' => ['Persetujuan hanya berlaku untuk periode draf.']],
                );
            }

            if ($fresh->approved_at !== null) {
                throw new BudgetRuleViolation(
                    'PERIOD_ALREADY_APPROVED',
                    'Anggaran periode ini sudah disetujui.',
                    ['status' => ['Anggaran sudah disetujui.']],
                );
            }

            $budgets = $fresh->budgets()->get();

            if ($budgets->isEmpty()) {
                throw new BudgetRuleViolation(
                    'PERIOD_HAS_NO_BUDGETS',
                    'Tambahkan minimal satu alokasi anggaran sebelum menyetujui periode.',
                    ['budgets' => ['Periode belum memiliki alokasi anggaran.']],
                );
            }

            $totalPlanned = $budgets->sum(fn ($budget): int => Money::toCents((string) $budget->planned_amount));

            if ($totalPlanned > Money::toCents((string) $fresh->initial_amount)) {
                throw new BudgetRuleViolation(
                    'ALLOCATION_LIMIT_EXCEEDED',
                    'Total alokasi anggaran tidak boleh melebihi dana awal periode.',
                    ['planned_amount' => ['Total rencana melebihi dana awal periode.']],
                );
            }

            $fresh->forceFill(['approved_at' => now()])->save();

            return $fresh->fresh();
        });
    }

    public function activate(User $user, BudgetPeriod $period): BudgetPeriod
    {
        return DB::transaction(function () use ($user, $period): BudgetPeriod {
            User::query()->whereKey($user->id)->lockForUpdate()->first();
            $fresh = $this->lockPeriod($period);

            if ($fresh->isActive()) {
                throw new BudgetRuleViolation(
                    'PERIOD_ALREADY_ACTIVE',
                    'Periode ini sudah berstatus aktif.',
                    ['status' => ['Periode sudah aktif.']],
                );
            }

            if (! $fresh->isDraft()) {
                throw new BudgetRuleViolation(
                    'PERIOD_NOT_DRAFT',
                    'Hanya periode berstatus draf yang dapat diaktifkan.',
                    ['status' => ['Periode selesai tidak dapat diaktifkan kembali.']],
                );
            }

            if ($fresh->approved_at === null) {
                throw new BudgetRuleViolation(
                    'PERIOD_NOT_APPROVED',
                    'Setujui rencana anggaran sebelum mengaktifkan periode.',
                    ['approval' => ['Anggaran periode belum disetujui.']],
                );
            }

            $otherActiveExists = BudgetPeriod::query()
                ->where('user_id', $fresh->user_id)
                ->where('status', BudgetPeriod::STATUS_ACTIVE)
                ->where('id', '!=', $fresh->id)
                ->exists();

            if ($otherActiveExists) {
                throw new BudgetRuleViolation(
                    'ACTIVE_PERIOD_EXISTS',
                    'Masih ada periode aktif lain. Selesaikan periode tersebut terlebih dahulu.',
                    ['status' => ['Hanya satu periode aktif yang diperbolehkan.']],
                );
            }

            $fresh->update([
                'status' => BudgetPeriod::STATUS_ACTIVE,
                'activated_at' => now(),
            ]);

            return $fresh->fresh();
        });
    }

    public function complete(BudgetPeriod $period): BudgetPeriod
    {
        return DB::transaction(function () use ($period): BudgetPeriod {
            $fresh = $this->lockPeriod($period);

            if (! $fresh->isActive()) {
                throw new BudgetRuleViolation(
                    'PERIOD_NOT_ACTIVE',
                    'Hanya periode berstatus aktif yang dapat diselesaikan.',
                    ['status' => ['Periode harus aktif sebelum diselesaikan.']],
                );
            }

            $fresh->update([
                'status' => BudgetPeriod::STATUS_COMPLETED,
                'completed_at' => now(),
            ]);

            return $fresh->fresh();
        });
    }

    private function lockPeriod(BudgetPeriod $period): BudgetPeriod
    {
        return BudgetPeriod::query()->whereKey($period->id)->lockForUpdate()->firstOrFail();
    }

    private function assertNoOverlap(int $userId, string $startDate, string $endDate, ?int $ignoreId = null): void
    {
        $overlapExists = BudgetPeriod::query()
            ->where('user_id', $userId)
            ->when($ignoreId !== null, fn ($query) => $query->where('id', '!=', $ignoreId))
            ->whereDate('start_date', '<=', $endDate)
            ->whereDate('end_date', '>=', $startDate)
            ->exists();

        if ($overlapExists) {
            throw new BudgetRuleViolation(
                'PERIOD_OVERLAP',
                'Rentang periode bertabrakan dengan periode lain milikmu.',
                [
                    'start_date' => ['Periode tidak boleh tumpang tindih dengan periode yang sudah ada.'],
                    'end_date' => ['Periode tidak boleh tumpang tindih dengan periode yang sudah ada.'],
                ],
            );
        }
    }
}
