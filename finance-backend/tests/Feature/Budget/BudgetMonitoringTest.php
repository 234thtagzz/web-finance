<?php

namespace Tests\Feature\Budget;

use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class BudgetMonitoringTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_summary_calculates_funds_utilization_alerts_and_daily_guidance(): void
    {
        Carbon::setTestNow('2026-12-01 10:00:00');

        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->active()->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-10',
            'initial_amount' => '100000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);
        $snack = Category::factory()->for($user)->expense()->create(['name' => 'Jajan']);
        $income = Category::factory()->for($user)->income()->create(['name' => 'Kiriman']);

        Budget::factory()->for($period, 'period')->for($food)->create([
            'planned_amount' => '60000.00',
            'alert_threshold' => '80.00',
        ]);
        Budget::factory()->for($period, 'period')->for($transport)->create([
            'planned_amount' => '40000.00',
            'alert_threshold' => '80.00',
        ]);

        $this->createTransactionFor($user, [
            'category_id' => $income->id,
            'amount' => '50000.00',
            'date' => '2026-12-01',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '30000.00',
            'date' => '2026-12-02',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $transport->id,
            'amount' => '35000.00',
            'date' => '2026-12-03',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $snack->id,
            'amount' => '5000.00',
            'date' => '2026-12-04',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '99999.00',
            'date' => '2026-11-30',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '88888.00',
            'date' => '2026-12-11',
        ]);
        $this->createTransactionFor($otherUser, [
            'amount' => '77777.00',
            'date' => '2026-12-05',
        ]);

        $response = $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/summary');

        $response->assertOk()
            ->assertJsonPath('message', 'Ringkasan periode anggaran berhasil diambil.')
            ->assertJsonPath('data.period.id', $period->id)
            ->assertJsonPath('data.initial_amount', '100000.00')
            ->assertJsonPath('data.actual_income', '50000.00')
            ->assertJsonPath('data.available_funds', '150000.00')
            ->assertJsonPath('data.total_planned_expenses', '100000.00')
            ->assertJsonPath('data.total_actual_expenses', '70000.00')
            ->assertJsonPath('data.remaining_funds', '80000.00')
            ->assertJsonPath('data.unallocated_funds', '50000.00')
            ->assertJsonPath('data.remaining_planned_budget', '35000.00')
            ->assertJsonPath('data.budget_utilization_percentage', '70.00')
            ->assertJsonPath('data.remaining_days', 10)
            ->assertJsonPath('data.daily_spending_limit', '4500.00')
            ->assertJsonPath('data.daily_spending_status', 'available')
            ->assertJsonPath('data.status_counts.safe', 1)
            ->assertJsonPath('data.status_counts.near_limit', 1)
            ->assertJsonPath('data.status_counts.exceeded', 0)
            ->assertJsonPath('data.status_counts.unallocated', 1)
            ->assertJsonPath('data.categories.0.category_id', $food->id)
            ->assertJsonPath('data.categories.0.planned_amount', '60000.00')
            ->assertJsonPath('data.categories.0.actual_amount', '30000.00')
            ->assertJsonPath('data.categories.0.remaining_amount', '30000.00')
            ->assertJsonPath('data.categories.0.utilization_percentage', '50.00')
            ->assertJsonPath('data.categories.0.alert_threshold', '80.00')
            ->assertJsonPath('data.categories.0.status', 'safe')
            ->assertJsonPath('data.categories.1.category_id', $transport->id)
            ->assertJsonPath('data.categories.1.utilization_percentage', '87.50')
            ->assertJsonPath('data.categories.1.status', 'near_limit')
            ->assertJsonPath('data.categories.2.category_id', $snack->id)
            ->assertJsonPath('data.categories.2.has_budget', false)
            ->assertJsonPath('data.categories.2.planned_amount', '0.00')
            ->assertJsonPath('data.categories.2.actual_amount', '5000.00')
            ->assertJsonPath('data.categories.2.remaining_amount', '-5000.00')
            ->assertJsonPath('data.categories.2.utilization_percentage', null)
            ->assertJsonPath('data.categories.2.status', 'unallocated')
            ->assertJsonCount(2, 'data.alerts')
            ->assertJsonPath('data.alerts.0.category_id', $transport->id)
            ->assertJsonPath('data.alerts.0.status', 'near_limit')
            ->assertJsonPath('data.alerts.1.category_id', $snack->id)
            ->assertJsonPath('data.alerts.1.status', 'unallocated');
    }

    public function test_summary_handles_zero_planned_amount_and_exceeded_budgets_safely(): void
    {
        Carbon::setTestNow('2026-12-10 10:00:00');

        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->active()->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000.00',
        ]);
        $zero = Category::factory()->for($user)->expense()->create(['name' => 'Nol']);
        $zeroSpent = Category::factory()->for($user)->expense()->create(['name' => 'Nol Terpakai']);
        $limited = Category::factory()->for($user)->expense()->create(['name' => 'Terbatas']);

        Budget::factory()->for($period, 'period')->for($zero)->create([
            'planned_amount' => '0.00',
            'alert_threshold' => '80.00',
        ]);
        Budget::factory()->for($period, 'period')->for($zeroSpent)->create([
            'planned_amount' => '0.00',
            'alert_threshold' => '80.00',
        ]);
        Budget::factory()->for($period, 'period')->for($limited)->create([
            'planned_amount' => '20000.00',
            'alert_threshold' => '90.00',
        ]);

        $this->createTransactionFor($user, ['category_id' => $zeroSpent->id, 'amount' => '1000.00', 'date' => '2026-12-02']);
        $this->createTransactionFor($user, ['category_id' => $limited->id, 'amount' => '25000.00', 'date' => '2026-12-03']);

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.categories.0.planned_amount', '0.00')
            ->assertJsonPath('data.categories.0.utilization_percentage', null)
            ->assertJsonPath('data.categories.0.status', 'unallocated')
            ->assertJsonPath('data.categories.1.planned_amount', '0.00')
            ->assertJsonPath('data.categories.1.utilization_percentage', null)
            ->assertJsonPath('data.categories.1.status', 'exceeded')
            ->assertJsonPath('data.categories.2.planned_amount', '20000.00')
            ->assertJsonPath('data.categories.2.actual_amount', '25000.00')
            ->assertJsonPath('data.categories.2.remaining_amount', '-5000.00')
            ->assertJsonPath('data.categories.2.utilization_percentage', '125.00')
            ->assertJsonPath('data.categories.2.status', 'exceeded')
            ->assertJsonPath('data.remaining_funds', '74000.00')
            ->assertJsonPath('data.daily_spending_limit', '3363.63')
            ->assertJsonPath('data.daily_spending_status', 'available');
    }

    public function test_daily_guidance_handles_deficit_zero_balance_and_period_end(): void
    {
        $user = User::factory()->create();
        $deficitPeriod = BudgetPeriod::factory()->for($user)->active()->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000.00',
        ]);
        $category = Category::factory()->for($user)->expense()->create();

        Carbon::setTestNow('2026-12-10 10:00:00');
        $this->createTransactionFor($user, [
            'category_id' => $category->id,
            'amount' => '150000.00',
            'date' => '2026-12-05',
        ]);

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$deficitPeriod->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.remaining_days', 22)
            ->assertJsonPath('data.remaining_funds', '-50000.00')
            ->assertJsonPath('data.daily_spending_limit', '0.00')
            ->assertJsonPath('data.daily_spending_status', 'deficit');

        Carbon::setTestNow('2027-01-05 10:00:00');

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$deficitPeriod->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.remaining_days', 0)
            ->assertJsonPath('data.daily_spending_limit', '0.00')
            ->assertJsonPath('data.daily_spending_status', 'period_ended');

        $zeroPeriod = BudgetPeriod::factory()->for($user)->active()->create([
            'start_date' => '2027-01-01',
            'end_date' => '2027-01-10',
            'initial_amount' => '0.00',
        ]);

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$zeroPeriod->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.remaining_funds', '0.00')
            ->assertJsonPath('data.daily_spending_limit', '0.00')
            ->assertJsonPath('data.daily_spending_status', 'no_funds');
    }

    public function test_late_transaction_is_assigned_by_transaction_date_and_recalculates_after_edit_or_delete(): void
    {
        Carbon::setTestNow('2026-12-03 09:00:00');

        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->completed()->create([
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-30',
            'initial_amount' => '500000.00',
        ]);
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $budget = Budget::factory()->for($period, 'period')->for($category)->create([
            'planned_amount' => '100000.00',
        ]);

        $create = $this->switchToUser($user)->postJson('/api/transactions', [
            'category_id' => $category->id,
            'amount' => '25000.00',
            'description' => 'Telat catat',
            'date' => '2026-11-29',
        ])->assertCreated();
        $transactionId = $create->json('data.id');

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.period.status', 'completed')
            ->assertJsonPath('data.total_actual_expenses', '25000.00')
            ->assertJsonPath('data.categories.0.actual_amount', '25000.00')
            ->assertJsonPath('data.categories.0.utilization_percentage', '25.00')
            ->assertJsonPath('data.categories.0.status', 'safe');

        $this->assertSame('100000.00', (string) $budget->fresh()->planned_amount);
        $this->assertDatabaseCount('budget_revisions', 0);

        $this->switchToUser($user)->putJson('/api/transactions/'.$transactionId, [
            'category_id' => $category->id,
            'amount' => '60000.00',
            'description' => 'Diperbarui',
            'date' => '2026-11-20',
        ])->assertOk();

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.total_actual_expenses', '60000.00')
            ->assertJsonPath('data.categories.0.status', 'safe');

        $this->switchToUser($user)->putJson('/api/transactions/'.$transactionId, [
            'category_id' => $category->id,
            'amount' => '60000.00',
            'description' => 'Pindah periode',
            'date' => '2026-12-02',
        ])->assertOk();

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.total_actual_expenses', '0.00')
            ->assertJsonPath('data.categories.0.status', 'safe');

        $this->switchToUser($user)->putJson('/api/transactions/'.$transactionId, [
            'category_id' => $category->id,
            'amount' => '110000.00',
            'description' => 'Kembali ke November',
            'date' => '2026-11-15',
        ])->assertOk();

        $this->switchToUser($user)->deleteJson('/api/transactions/'.$transactionId)
            ->assertNoContent();

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.total_actual_expenses', '0.00')
            ->assertJsonPath('data.categories.0.actual_amount', '0.00')
            ->assertJsonPath('data.remaining_funds', '500000.00');

        $this->assertDatabaseMissing('transactions', ['id' => $transactionId]);
        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_summary_is_isolated_by_period_dates_and_user_ownership(): void
    {
        Carbon::setTestNow('2026-12-15 10:00:00');

        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $november = BudgetPeriod::factory()->for($user)->completed()->create([
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-30',
        ]);
        $december = BudgetPeriod::factory()->for($user)->active()->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
        ]);
        $novCategory = Category::factory()->for($user)->expense()->create();
        $decCategory = Category::factory()->for($user)->expense()->create();

        $this->createTransactionFor($user, ['category_id' => $novCategory->id, 'amount' => '10000.00', 'date' => '2026-11-10']);
        $this->createTransactionFor($user, ['category_id' => $decCategory->id, 'amount' => '20000.00', 'date' => '2026-12-10']);

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$november->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.total_actual_expenses', '10000.00');

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$december->id.'/summary')
            ->assertOk()
            ->assertJsonPath('data.total_actual_expenses', '20000.00');

        $this->switchToUser($otherUser)->getJson('/api/budget-periods/'.$december->id.'/summary')
            ->assertNotFound();

        $this->assertSame(0, Transaction::query()->where('user_id', $otherUser->id)->count());
    }

    public function test_summary_builds_daily_spending_trend_from_expense_transactions_only(): void
    {
        Carbon::setTestNow('2026-12-10 10:00:00');

        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->active()->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-05',
            'initial_amount' => '100000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $salary = Category::factory()->for($user)->income()->create(['name' => 'Gaji']);

        $this->createTransactionFor($user, [
            'category_id' => $salary->id,
            'amount' => '50000.00',
            'date' => '2026-12-01',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '100.10',
            'date' => '2026-12-02',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '0.20',
            'date' => '2026-12-02',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '0.01',
            'date' => '2026-12-04',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '999.99',
            'date' => '2026-11-30',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '888.88',
            'date' => '2026-12-06',
        ]);
        $this->createTransactionFor($otherUser, [
            'category_id' => Category::factory()->for($otherUser)->expense()->create()->id,
            'amount' => '777.77',
            'date' => '2026-12-02',
        ]);

        $response = $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/summary');

        $response->assertOk()
            ->assertJsonCount(5, 'data.daily_spending')
            ->assertJsonPath('data.daily_spending.0.date', '2026-12-01')
            ->assertJsonPath('data.daily_spending.0.amount', '0.00')
            ->assertJsonPath('data.daily_spending.0.cumulative_amount', '0.00')
            ->assertJsonPath('data.daily_spending.1.date', '2026-12-02')
            ->assertJsonPath('data.daily_spending.1.amount', '100.30')
            ->assertJsonPath('data.daily_spending.1.cumulative_amount', '100.30')
            ->assertJsonPath('data.daily_spending.2.date', '2026-12-03')
            ->assertJsonPath('data.daily_spending.2.amount', '0.00')
            ->assertJsonPath('data.daily_spending.2.cumulative_amount', '100.30')
            ->assertJsonPath('data.daily_spending.3.date', '2026-12-04')
            ->assertJsonPath('data.daily_spending.3.amount', '0.01')
            ->assertJsonPath('data.daily_spending.3.cumulative_amount', '100.31')
            ->assertJsonPath('data.daily_spending.4.date', '2026-12-05')
            ->assertJsonPath('data.daily_spending.4.amount', '0.00')
            ->assertJsonPath('data.daily_spending.4.cumulative_amount', '100.31')
            ->assertJsonPath('data.total_actual_expenses', '100.31')
            ->assertJsonPath('data.actual_income', '50000.00');
    }
}
