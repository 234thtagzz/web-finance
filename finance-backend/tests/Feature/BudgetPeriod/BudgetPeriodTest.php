<?php

namespace Tests\Feature\BudgetPeriod;

use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class BudgetPeriodTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_user_can_create_budget_period_with_draft_status(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $response = $this->switchToUser($user)->postJson('/api/budget-periods', [
            'name' => '  Uang saku Desember  ',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '1500000',
            'user_id' => $otherUser->id,
            'status' => 'active',
        ]);

        $response->assertCreated()
            ->assertJsonPath('message', 'Periode anggaran berhasil dibuat.')
            ->assertJsonPath('data.name', 'Uang saku Desember')
            ->assertJsonPath('data.start_date', '2026-12-01')
            ->assertJsonPath('data.end_date', '2026-12-31')
            ->assertJsonPath('data.initial_amount', '1500000.00')
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonPath('data.budgets_count', 0)
            ->assertJsonMissingPath('data.user_id')
            ->assertHeader('Location');

        $this->assertDatabaseHas('budget_periods', [
            'user_id' => $user->id,
            'name' => 'Uang saku Desember',
            'status' => 'draft',
        ]);
        $this->assertDatabaseMissing('budget_periods', ['user_id' => $otherUser->id]);
    }

    public function test_period_creation_validates_fields_and_date_range(): void
    {
        $user = User::factory()->create();

        $this->switchToUser($user)->postJson('/api/budget-periods', [])
            ->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['name', 'start_date', 'end_date', 'initial_amount']);

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)->postJson('/api/budget-periods', [
            'name' => 'Periode terbalik',
            'start_date' => '2026-12-31',
            'end_date' => '2026-12-01',
            'initial_amount' => '100000',
        ])->assertUnprocessable()->assertJsonValidationErrors(['end_date']);

        foreach (['-1', '-0.01', '12.345', 'abc', '10000000000000'] as $amount) {
            $this->app['auth']->forgetGuards();

            $this->switchToUser($user)->postJson('/api/budget-periods', [
                'name' => 'Periode uji',
                'start_date' => '2026-12-01',
                'end_date' => '2026-12-31',
                'initial_amount' => $amount,
            ])->assertUnprocessable()->assertJsonValidationErrors(['initial_amount']);
        }

        $this->assertDatabaseCount('budget_periods', 0);
    }

    public function test_period_creation_prevents_overlapping_periods_for_same_user(): void
    {
        $user = User::factory()->create();
        BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-15',
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods', [
            'name' => 'Tumpang tindih',
            'start_date' => '2026-12-15',
            'end_date' => '2026-12-31',
            'initial_amount' => '500000',
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_OVERLAP')
            ->assertJsonValidationErrors(['start_date']);

        $this->assertDatabaseCount('budget_periods', 1);

        $otherUser = User::factory()->create();

        $this->switchToUser($otherUser)->postJson('/api/budget-periods', [
            'name' => 'Pengguna lain',
            'start_date' => '2026-12-15',
            'end_date' => '2026-12-31',
            'initial_amount' => '500000',
        ])->assertCreated();
    }

    public function test_user_can_update_and_delete_own_draft_period(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '1000000.00',
        ]);

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$period->id, [
            'name' => 'Diperbarui',
            'start_date' => '2026-12-02',
            'end_date' => '2026-12-30',
            'initial_amount' => '1250000.50',
        ])->assertOk()
            ->assertJsonPath('data.name', 'Diperbarui')
            ->assertJsonPath('data.initial_amount', '1250000.50');

        $this->switchToUser($user)->deleteJson('/api/budget-periods/'.$period->id)
            ->assertNoContent();

        $this->assertDatabaseMissing('budget_periods', ['id' => $period->id]);
    }

    public function test_draft_period_with_transactions_cannot_be_deleted(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
        ]);
        $this->createTransactionFor($user, ['date' => '2026-12-10']);

        $this->switchToUser($user)->deleteJson('/api/budget-periods/'.$period->id)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_HAS_TRANSACTIONS');

        $this->assertDatabaseHas('budget_periods', ['id' => $period->id]);
    }

    public function test_active_and_completed_periods_cannot_be_edited_or_deleted(): void
    {
        $user = User::factory()->create();
        $active = BudgetPeriod::factory()->for($user)->active()->create();
        $completed = BudgetPeriod::factory()->for($user)->completed()->create([
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-31',
        ]);

        $payload = [
            'name' => 'Ubah',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000',
        ];

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$active->id, $payload)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_NOT_EDITABLE');

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$completed->id, $payload)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_NOT_EDITABLE');

        $this->switchToUser($user)->deleteJson('/api/budget-periods/'.$active->id)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_NOT_DELETABLE');

        $this->switchToUser($user)->deleteJson('/api/budget-periods/'.$completed->id)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_NOT_DELETABLE');
    }

    public function test_approval_requires_budget_and_then_allows_activation_and_completion(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '500000.00',
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/approve')
            ->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_HAS_NO_BUDGETS');

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/activate')
            ->assertUnprocessable()
            ->assertJsonPath('code', 'PERIOD_NOT_APPROVED');

        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        Budget::factory()->for($period, 'period')->for($category)->create([
            'planned_amount' => '400000.00',
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/approve')
            ->assertOk()
            ->assertJsonPath('data.status', 'draft');

        $this->assertNotNull($period->fresh()->approved_at);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/activate')
            ->assertOk()
            ->assertJsonPath('data.status', 'active');

        $this->assertNotNull($period->fresh()->activated_at);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/complete')
            ->assertOk()
            ->assertJsonPath('data.status', 'completed');

        $this->assertNotNull($period->fresh()->completed_at);

        $this->switchToUser($user)->getJson('/api/budget-periods/'.$period->id)
            ->assertOk()
            ->assertJsonPath('data.status', 'completed');
    }

    public function test_only_one_active_period_is_allowed(): void
    {
        $user = User::factory()->create();
        BudgetPeriod::factory()->for($user)->active()->create([
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-30',
        ]);
        $draft = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
        ]);
        $category = Category::factory()->for($user)->expense()->create();
        Budget::factory()->for($draft, 'period')->for($category)->create();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$draft->id.'/approve')->assertOk();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$draft->id.'/activate')
            ->assertUnprocessable()
            ->assertJsonPath('code', 'ACTIVE_PERIOD_EXISTS');

        $this->assertSame('draft', $draft->fresh()->status);
    }

    public function test_period_isolation_between_users(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $period = BudgetPeriod::factory()->for($owner)->create();

        $this->switchToUser($otherUser)->getJson('/api/budget-periods')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->switchToUser($otherUser)->getJson('/api/budget-periods/'.$period->id)
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->switchToUser($otherUser)->putJson('/api/budget-periods/'.$period->id, [
            'name' => 'Ambil',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000',
        ])->assertNotFound();

        $this->switchToUser($otherUser)->deleteJson('/api/budget-periods/'.$period->id)
            ->assertNotFound();

        $this->switchToUser($otherUser)->postJson('/api/budget-periods/'.$period->id.'/approve')
            ->assertNotFound();

        $this->assertDatabaseHas('budget_periods', ['id' => $period->id, 'user_id' => $owner->id]);
    }

    public function test_user_can_list_and_filter_period_history(): void
    {
        $user = User::factory()->create();
        $draft = BudgetPeriod::factory()->for($user)->create(['name' => 'Draf']);
        $completed = BudgetPeriod::factory()->for($user)->completed()->create([
            'name' => 'Oktober',
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-31',
        ]);

        $this->switchToUser($user)->getJson('/api/budget-periods')
            ->assertOk()
            ->assertJsonPath('message', 'Daftar periode anggaran berhasil diambil.')
            ->assertJsonCount(2, 'data')
            ->assertJsonStructure(['data', 'meta', 'links']);

        $this->switchToUser($user)->getJson('/api/budget-periods?status=completed')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $completed->id);

        $this->switchToUser($user)->getJson('/api/budget-periods?status=invalid')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);

        $this->assertDatabaseHas('budget_periods', ['id' => $draft->id]);
    }

    public function test_edit_period_prevents_overlap_with_other_periods(): void
    {
        $user = User::factory()->create();
        $first = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-15',
        ]);
        $second = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-16',
            'end_date' => '2026-12-31',
        ]);

        $this->switchToUser($user)->putJson('/api/budget-periods/'.$second->id, [
            'name' => 'Bentrok',
            'start_date' => '2026-12-15',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000',
        ])->assertUnprocessable()->assertJsonPath('code', 'PERIOD_OVERLAP');

        $this->assertDatabaseHas('budget_periods', ['id' => $first->id]);
    }
}
