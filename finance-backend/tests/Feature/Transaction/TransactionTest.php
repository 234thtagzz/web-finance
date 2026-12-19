<?php

namespace Tests\Feature\Transaction;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class TransactionTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_user_can_create_transaction_with_owned_category_and_nested_category_resource(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);

        $response = $this->switchToUser($user)->postJson('/api/transactions', [
            'category_id' => $category->id,
            'amount' => '125000.50',
            'description' => '  Makan malam keluarga  ',
            'date' => '2026-12-19',
            'user_id' => $otherUser->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('message', 'Transaksi berhasil dibuat.')
            ->assertJsonPath('data.category_id', $category->id)
            ->assertJsonPath('data.amount', '125000.50')
            ->assertJsonPath('data.description', 'Makan malam keluarga')
            ->assertJsonPath('data.date', '2026-12-19')
            ->assertJsonPath('data.category.id', $category->id)
            ->assertJsonPath('data.category.name', 'Makan')
            ->assertJsonPath('data.category.type', 'expense')
            ->assertJsonMissingPath('data.user_id')
            ->assertJsonStructure([
                'message',
                'data' => [
                    'id', 'category_id', 'amount', 'description', 'date',
                    'category' => ['id', 'name', 'type', 'created_at', 'updated_at'],
                    'created_at', 'updated_at',
                ],
            ])
            ->assertHeader('Location');

        $this->assertDatabaseHas('transactions', [
            'user_id' => $user->id,
            'category_id' => $category->id,
            'description' => 'Makan malam keluarga',
        ]);
        $stored = \App\Models\Transaction::query()->firstOrFail();
        $this->assertSame('2026-12-19', $stored->date->toDateString());
        $this->assertDatabaseMissing('transactions', ['user_id' => $otherUser->id]);
        $this->assertDatabaseCount('transactions', 1);
    }

    public function test_description_is_optional_and_empty_description_is_stored_as_null(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->income()->create(['name' => 'Gaji']);

        $this->switchToUser($user)->postJson('/api/transactions', [
            'category_id' => $category->id,
            'amount' => '5000000',
            'description' => '   ',
            'date' => '2026-12-01',
        ])->assertCreated()
            ->assertJsonPath('data.amount', '5000000.00')
            ->assertJsonPath('data.description', null);

        $this->assertDatabaseHas('transactions', [
            'user_id' => $user->id,
            'description' => null,
        ]);
    }

    public function test_transaction_creation_validates_required_fields_and_amount(): void
    {
        $user = User::factory()->create();

        $this->switchToUser($user)->postJson('/api/transactions', [])
            ->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['category_id', 'amount', 'date']);

        foreach (['0', '0.00', '-5000', '12.345', 'abc', '1,5', '12345678901234', ''] as $amount) {
            $this->app['auth']->forgetGuards();

            $this->switchToUser($user)->postJson('/api/transactions', [
                'category_id' => Category::factory()->for($user)->expense()->create()->id,
                'amount' => $amount,
                'date' => '2026-12-19',
            ])->assertUnprocessable()
                ->assertJsonValidationErrors(['amount']);
        }

        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_transaction_creation_validates_date_and_description_length(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create();

        foreach (['2026-02-30', '19-12-2026', '2026/12/19', 'besok'] as $date) {
            $this->app['auth']->forgetGuards();

            $this->switchToUser($user)->postJson('/api/transactions', [
                'category_id' => $category->id,
                'amount' => '1000',
                'date' => $date,
            ])->assertUnprocessable()
                ->assertJsonValidationErrors(['date']);
        }

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)->postJson('/api/transactions', [
            'category_id' => $category->id,
            'amount' => '1000',
            'description' => str_repeat('a', 256),
            'date' => '2026-12-19',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['description']);

        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_transaction_creation_accepts_minimum_amount_and_two_decimal_places(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create();

        $this->switchToUser($user)->postJson('/api/transactions', [
            'category_id' => $category->id,
            'amount' => '0.01',
            'date' => '2026-12-19',
        ])->assertCreated()
            ->assertJsonPath('data.amount', '0.01');
    }

    public function test_user_can_view_own_transaction(): void
    {
        $user = User::factory()->create();
        $transaction = $this->createTransactionFor($user, [
            'amount' => '75000.25',
            'description' => 'Belanja bulanan',
            'date' => '2026-12-15',
        ]);

        $this->switchToUser($user)
            ->getJson('/api/transactions/'.$transaction->id)
            ->assertOk()
            ->assertJsonPath('data.id', $transaction->id)
            ->assertJsonPath('data.amount', '75000.25')
            ->assertJsonPath('data.description', 'Belanja bulanan')
            ->assertJsonPath('data.date', '2026-12-15')
            ->assertJsonPath('data.category.id', $transaction->category_id);
    }

    public function test_user_can_update_own_transaction(): void
    {
        $user = User::factory()->create();
        $oldCategory = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $newCategory = Category::factory()->for($user)->income()->create(['name' => 'Gaji']);
        $transaction = Transaction::forceCreate([
            'user_id' => $user->id,
            'category_id' => $oldCategory->id,
            'amount' => '100000.00',
            'description' => 'Awal',
            'date' => '2026-12-01',
        ]);

        $this->switchToUser($user)->putJson('/api/transactions/'.$transaction->id, [
            'category_id' => $newCategory->id,
            'amount' => '250000.75',
            'description' => 'Diperbarui',
            'date' => '2026-12-20',
        ])->assertOk()
            ->assertJsonPath('message', 'Transaksi berhasil diperbarui.')
            ->assertJsonPath('data.category_id', $newCategory->id)
            ->assertJsonPath('data.category.type', 'income')
            ->assertJsonPath('data.amount', '250000.75')
            ->assertJsonPath('data.description', 'Diperbarui')
            ->assertJsonPath('data.date', '2026-12-20');

        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'user_id' => $user->id,
            'category_id' => $newCategory->id,
        ]);
        $this->assertSame('2026-12-20', $transaction->fresh()->date->toDateString());
    }

    public function test_transaction_update_validates_input_and_owned_category(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $foreignCategory = Category::factory()->for($otherUser)->expense()->create();
        $transaction = $this->createTransactionFor($user);

        $this->switchToUser($user)->putJson('/api/transactions/'.$transaction->id, [
            'category_id' => $foreignCategory->id,
            'amount' => '-10',
            'description' => str_repeat('x', 256),
            'date' => 'bukan-tanggal',
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['category_id', 'amount', 'description', 'date']);

        $this->assertDatabaseMissing('transactions', ['category_id' => $foreignCategory->id]);
    }

    public function test_user_can_delete_own_transaction(): void
    {
        $user = User::factory()->create();
        $transaction = $this->createTransactionFor($user);

        $this->switchToUser($user)
            ->deleteJson('/api/transactions/'.$transaction->id)
            ->assertNoContent();

        $this->assertDatabaseMissing('transactions', ['id' => $transaction->id]);
    }

    public function test_missing_transaction_returns_not_found(): void
    {
        $user = User::factory()->create();

        $this->switchToUser($user)->getJson('/api/transactions/99999')
            ->assertNotFound()
            ->assertJsonPath('message', 'Data tidak ditemukan.')
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->switchToUser($user)->putJson('/api/transactions/99999', [])
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->switchToUser($user)->deleteJson('/api/transactions/99999')
            ->assertNotFound();
    }
}
