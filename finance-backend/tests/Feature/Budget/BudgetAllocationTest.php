<?php

namespace Tests\Feature\Budget;

use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class BudgetAllocationTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_user_can_add_update_and_remove_allocation_in_draft_period(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'initial_amount' => '1000000.00',
        ]);
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);

        $create = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $category->id,
            'planned_amount' => '350000',
            'alert_threshold' => '75',
        ]);

        $create->assertCreated()
            ->assertJsonPath('message', 'Alokasi anggaran berhasil ditambahkan.')
            ->assertJsonPath('data.category_id', $category->id)
            ->assertJsonPath('data.planned_amount', '350000.00')
            ->assertJsonPath('data.alert_threshold', '75.00')
            ->assertJsonPath('data.category.name', 'Makan')
            ->assertHeader('Location');

        $budgetId = $create->json('data.id');

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$period->id.'/budgets/'.$budgetId, [
            'planned_amount' => '400000.50',
            'alert_threshold' => '90',
        ])->assertOk()
            ->assertJsonPath('data.planned_amount', '400000.50')
            ->assertJsonPath('data.alert_threshold', '90.00');

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/budgets')
            ->assertOk()
            ->assertJsonPath('message', 'Daftar alokasi anggaran berhasil diambil.')
            ->assertJsonPath('data.0.category.id', $category->id)
            ->assertJsonStructure(['data', 'meta', 'links']);

        $this->switchToUser($user)->deleteJson('/api/budget-periods/'.$period->id.'/budgets/'.$budgetId)
            ->assertNoContent();

        $this->assertDatabaseCount('budgets', 0);
        $this->assertDatabaseCount('budget_revisions', 0);
    }

    public function test_allocation_validation_rejects_duplicates_income_foreign_and_invalid_amounts(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create(['initial_amount' => '1000000.00']);
        $expense = Category::factory()->for($user)->expense()->create();
        $income = Category::factory()->for($user)->income()->create();
        $foreign = Category::factory()->for($otherUser)->expense()->create();

        foreach ([$income->id, $foreign->id] as $invalidCategoryId) {
            $this->app['auth']->forgetGuards();

            $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
                'category_id' => $invalidCategoryId,
                'planned_amount' => '100000',
            ])->assertUnprocessable()->assertJsonValidationErrors(['category_id']);
        }

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $expense->id,
            'planned_amount' => '100000',
            'alert_threshold' => '120',
        ])->assertUnprocessable()->assertJsonValidationErrors(['alert_threshold']);

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $expense->id,
            'planned_amount' => '-10',
        ])->assertUnprocessable()->assertJsonValidationErrors(['planned_amount']);

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $expense->id,
            'planned_amount' => '100000',
        ])->assertCreated();

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $expense->id,
            'planned_amount' => '50000',
        ])->assertUnprocessable()->assertJsonPath('code', 'DUPLICATE_BUDGET_CATEGORY');

        $this->assertDatabaseCount('budgets', 1);
    }

    public function test_total_planned_allocation_cannot_exceed_initial_amount(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create(['initial_amount' => '500000.00']);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $food->id,
            'planned_amount' => '400000.00',
        ])->assertCreated();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $transport->id,
            'planned_amount' => '100000.01',
        ])->assertUnprocessable()->assertJsonPath('code', 'ALLOCATION_LIMIT_EXCEEDED');

        $budgetId = Budget::query()->firstOrFail()->id;

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$period->id.'/budgets/'.$budgetId, [
            'planned_amount' => '500000.01',
        ])->assertUnprocessable()->assertJsonPath('code', 'ALLOCATION_LIMIT_EXCEEDED');

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $transport->id,
            'planned_amount' => '100000.00',
        ])->assertCreated();

        $this->assertDatabaseCount('budgets', 2);
    }

    public function test_updating_allocations_invalidates_draft_approval(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create(['initial_amount' => '500000.00']);
        $category = Category::factory()->for($user)->expense()->create();

        $create = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $category->id,
            'planned_amount' => '200000.00',
        ]);
        $budgetId = $create->json('data.id');

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/approve')->assertOk();
        $this->assertNotNull($period->fresh()->approved_at);

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$period->id.'/budgets/'.$budgetId, [
            'planned_amount' => '250000.00',
        ])->assertOk();

        $this->assertNull($period->fresh()->approved_at);
        $this->assertDatabaseCount('budget_revisions', 0);
    }

    public function test_active_period_changes_are_recorded_as_revisions_and_completed_period_is_read_only(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->active()->create([
            'initial_amount' => '1000000.00',
        ]);
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);

        $create = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $category->id,
            'planned_amount' => '300000.00',
        ]);
        $budgetId = $create->json('data.id');

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$period->id.'/budgets/'.$budgetId, [
            'planned_amount' => '350000.00',
            'alert_threshold' => '85',
        ])->assertOk();

        $this->switchToUser($user)->deleteJson('/api/budget-periods/'.$period->id.'/budgets/'.$budgetId)
            ->assertNoContent();

        $this->assertDatabaseCount('budget_revisions', 3);

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id.'/revisions')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.action', 'deleted')
            ->assertJsonPath('data.1.action', 'updated')
            ->assertJsonPath('data.1.planned_amount_before', '300000.00')
            ->assertJsonPath('data.1.planned_amount_after', '350000.00')
            ->assertJsonPath('data.2.action', 'created')
            ->assertJsonPath('data.2.planned_amount_after', '300000.00');

        $period->update(['status' => BudgetPeriod::STATUS_COMPLETED, 'completed_at' => now()]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $category->id,
            'planned_amount' => '100000.00',
        ])->assertUnprocessable()->assertJsonPath('code', 'PERIOD_COMPLETED');

        $this->assertDatabaseCount('budgets', 0);
    }

    public function test_allocation_ownership_is_isolated_between_users(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $period = BudgetPeriod::factory()->for($owner)->create(['initial_amount' => '500000.00']);
        $category = Category::factory()->for($owner)->expense()->create();
        $budget = Budget::factory()->for($period, 'period')->for($category)->create([
            'planned_amount' => '100000.00',
        ]);

        $this->switchToUser($otherUser)->getJson('/api/budget-periods/'.$period->id.'/budgets')
            ->assertNotFound();

        $this->switchToUser($otherUser)->postJson('/api/budget-periods/'.$period->id.'/budgets', [
            'category_id' => $category->id,
            'planned_amount' => '100000.00',
        ])->assertNotFound();

        $this->switchToUser($otherUser)->putJson('/api/budget-periods/'.$period->id.'/budgets/'.$budget->id, [
            'planned_amount' => '200000.00',
        ])->assertNotFound();

        $this->switchToUser($otherUser)->deleteJson('/api/budget-periods/'.$period->id.'/budgets/'.$budget->id)
            ->assertNotFound();

        $this->assertDatabaseHas('budgets', ['id' => $budget->id, 'planned_amount' => '100000.00']);
    }

    public function test_category_used_by_budget_cannot_be_deleted(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create();
        $category = Category::factory()->for($user)->expense()->create();
        Budget::factory()->for($period, 'period')->for($category)->create();

        $this->switchToUser($user)->deleteJson('/api/categories/'.$category->id)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'CATEGORY_IN_USE');

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }
}
