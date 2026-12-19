<?php

namespace Tests\Feature\Transaction;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class TransactionIsolationTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_user_cannot_view_update_or_delete_another_users_transaction(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $transaction = $this->createTransactionFor($owner, [
            'amount' => '777777.00',
            'description' => 'Dana rahasia pemilik',
        ]);
        $headers = $this->bearerHeaders($intruder);

        $this->withHeaders($headers)->getJson('/api/transactions/'.$transaction->id)
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->withHeaders($headers)->putJson('/api/transactions/'.$transaction->id, [
            'category_id' => $transaction->category_id,
            'amount' => '1.00',
            'description' => 'Diretas',
            'date' => '2026-12-19',
        ])->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->withHeaders($headers)->putJson('/api/transactions/'.$transaction->id, [
            'category_id' => Category::factory()->for($intruder)->expense()->create()->id,
            'amount' => '1.00',
            'description' => 'Diretas',
            'date' => '2026-12-19',
        ])->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->withHeaders($headers)->putJson('/api/transactions/'.$transaction->id, [])
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->withHeaders($headers)->deleteJson('/api/transactions/'.$transaction->id)
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'user_id' => $owner->id,
            'amount' => '777777.00',
            'description' => 'Dana rahasia pemilik',
        ]);
    }

    public function test_user_cannot_create_transaction_using_another_users_category(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $category = Category::factory()->for($owner)->expense()->create(['name' => 'Makan Pemilik']);

        $this->switchToUser($intruder)->postJson('/api/transactions', [
            'category_id' => $category->id,
            'amount' => '50000.00',
            'description' => 'Coba pakai kategori orang lain',
            'date' => '2026-12-19',
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['category_id']);

        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_user_cannot_move_own_transaction_to_another_users_category(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $transaction = $this->createTransactionFor($intruder);
        $ownerCategory = Category::factory()->for($owner)->expense()->create();

        $this->switchToUser($intruder)->putJson('/api/transactions/'.$transaction->id, [
            'category_id' => $ownerCategory->id,
            'amount' => '100000.00',
            'date' => '2026-12-19',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['category_id']);

        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'category_id' => $transaction->category_id,
        ]);
    }

    public function test_user_cannot_transfer_transaction_ownership_via_user_id(): void
    {
        $owner = User::factory()->create();
        $victim = User::factory()->create();
        $category = Category::factory()->for($owner)->expense()->create();
        $transaction = Transaction::forceCreate([
            'user_id' => $owner->id,
            'category_id' => $category->id,
            'amount' => '100000.00',
            'description' => 'Awal',
            'date' => '2026-12-19',
        ]);

        $this->switchToUser($owner)->putJson('/api/transactions/'.$transaction->id, [
            'category_id' => $category->id,
            'amount' => '100000.00',
            'description' => 'Tetap milik sendiri',
            'date' => '2026-12-19',
            'user_id' => $victim->id,
        ])->assertOk();

        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'user_id' => $owner->id,
        ]);
        $this->assertDatabaseMissing('transactions', [
            'id' => $transaction->id,
            'user_id' => $victim->id,
        ]);
    }

    public function test_visitor_cannot_access_transaction_endpoints_without_valid_token(): void
    {
        $owner = User::factory()->create();
        $transaction = $this->createTransactionFor($owner);
        $category = Category::factory()->for($owner)->expense()->create();

        $this->getJson('/api/transactions')
            ->assertUnauthorized()
            ->assertJsonPath('code', 'UNAUTHENTICATED');
        $this->getJson('/api/transactions/'.$transaction->id)->assertUnauthorized();
        $this->postJson('/api/transactions', [
            'category_id' => $category->id,
            'amount' => '1000',
            'date' => '2026-12-19',
        ])->assertUnauthorized();
        $this->putJson('/api/transactions/'.$transaction->id, [
            'category_id' => $category->id,
            'amount' => '1000',
            'date' => '2026-12-19',
        ])->assertUnauthorized();
        $this->deleteJson('/api/transactions/'.$transaction->id)->assertUnauthorized();

        $this->assertDatabaseHas('transactions', ['id' => $transaction->id]);
    }

    public function test_filtering_by_another_users_category_returns_empty_result(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $ownerCategory = Category::factory()->for($owner)->expense()->create();

        $this->switchToUser($intruder)
            ->getJson('/api/transactions?category_id='.$ownerCategory->id)
            ->assertOk()
            ->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.total', 0);
    }
}
