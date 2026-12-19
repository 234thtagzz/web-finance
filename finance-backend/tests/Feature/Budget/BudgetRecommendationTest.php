<?php

namespace Tests\Feature\Budget;

use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class BudgetRecommendationTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_recommendations_use_equal_estimate_when_no_history_exists_and_do_not_persist_budgets(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '600000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $response = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$transport->id, $food->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('message', 'Rekomendasi anggaran berhasil dihitung.')
            ->assertJsonPath('data.budget_period_id', $period->id)
            ->assertJsonPath('data.initial_amount', '600000.00')
            ->assertJsonPath('data.total_recommended', '600000.00')
            ->assertJsonPath('data.unallocated_amount', '0.00')
            ->assertJsonPath('data.data_source', 'estimate')
            ->assertJsonPath('data.history_period_count', 0)
            ->assertJsonPath('data.categories.0.category_id', $food->id)
            ->assertJsonPath('data.categories.0.recommended_amount', '300000.00')
            ->assertJsonPath('data.categories.0.priority', false)
            ->assertJsonPath('data.categories.0.data_source', 'estimate')
            ->assertJsonPath('data.categories.0.confidence', 'low')
            ->assertJsonPath('data.categories.1.category_id', $transport->id)
            ->assertJsonPath('data.categories.1.recommended_amount', '300000.00');

        $this->assertDatabaseCount('budgets', 0);

        $second = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$transport->id, $food->id],
        ]);
        $this->assertSame($response->json('data'), $second->json('data'));
    }

    public function test_priority_categories_receive_double_weight_in_estimate_mode(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '1000000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $response = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
            'priority_category_ids' => [$food->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.categories.0.category_id', $food->id)
            ->assertJsonPath('data.categories.0.priority', true)
            ->assertJsonPath('data.categories.0.recommended_amount', '666666.67')
            ->assertJsonPath('data.categories.1.category_id', $transport->id)
            ->assertJsonPath('data.categories.1.priority', false)
            ->assertJsonPath('data.categories.1.recommended_amount', '333333.33')
            ->assertJsonPath('data.total_recommended', '1000000.00');
    }

    public function test_recommendations_use_completed_historical_periods_when_relevant_data_exists(): void
    {
        $user = User::factory()->create();
        $historyPeriod = BudgetPeriod::factory()->for($user)->completed()->create([
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-31',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);
        $income = Category::factory()->for($user)->income()->create(['name' => 'Gaji']);

        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '300000.00',
            'date' => '2026-10-10',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $transport->id,
            'amount' => '100000.00',
            'date' => '2026-10-11',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $income->id,
            'amount' => '900000.00',
            'date' => '2026-10-01',
        ]);

        $current = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '400000.00',
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$current->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.data_source', 'historical')
            ->assertJsonPath('data.history_period_count', 1)
            ->assertJsonPath('data.categories.0.recommended_amount', '300000.00')
            ->assertJsonPath('data.categories.0.data_source', 'historical')
            ->assertJsonPath('data.categories.0.confidence', 'medium')
            ->assertJsonPath('data.categories.1.recommended_amount', '100000.00');

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$current->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
            'priority_category_ids' => [$transport->id],
        ])->assertOk()
            ->assertJsonPath('data.categories.0.recommended_amount', '240000.00')
            ->assertJsonPath('data.categories.1.recommended_amount', '160000.00')
            ->assertJsonPath('data.categories.1.priority', true);

        $this->assertDatabaseCount('budgets', 0);
    }

    public function test_completed_history_without_selected_spending_falls_back_to_estimate(): void
    {
        $user = User::factory()->create();
        BudgetPeriod::factory()->for($user)->completed()->create([
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-31',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);
        $current = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '200000.00',
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$current->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.data_source', 'estimate')
            ->assertJsonPath('data.history_period_count', 1)
            ->assertJsonPath('data.categories.0.recommended_amount', '100000.00')
            ->assertJsonPath('data.categories.1.recommended_amount', '100000.00');
    }

    public function test_recommendation_preserves_decimal_precision_for_uneven_totals(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000.01',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.categories.0.recommended_amount', '50000.01')
            ->assertJsonPath('data.categories.1.recommended_amount', '50000.00')
            ->assertJsonPath('data.total_recommended', '100000.01')
            ->assertJsonPath('data.unallocated_amount', '0.00');
    }

    public function test_recommendation_validates_categories_priority_and_ownership(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
        ]);
        $food = Category::factory()->for($user)->expense()->create();
        $transport = Category::factory()->for($user)->expense()->create();
        $income = Category::factory()->for($user)->income()->create();
        $foreign = Category::factory()->for($otherUser)->expense()->create();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category_ids']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$income->id, $foreign->id],
        ])->assertUnprocessable()->assertJsonValidationErrors(['category_ids.0', 'category_ids.1']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id],
            'priority_category_ids' => [$transport->id],
        ])->assertUnprocessable()->assertJsonValidationErrors(['priority_category_ids']);

        $this->switchToUser($otherUser)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id],
        ])->assertNotFound();

        $this->assertDatabaseCount('budgets', 0);
    }

    public function test_recommendations_are_only_available_for_draft_periods(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->active()->create();
        $food = Category::factory()->for($user)->expense()->create();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id],
        ])->assertUnprocessable()->assertJsonPath('code', 'PERIOD_NOT_DRAFT');

        $this->assertDatabaseCount('budgets', 0);
    }
}
