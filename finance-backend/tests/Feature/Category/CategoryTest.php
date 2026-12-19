<?php

namespace Tests\Feature\Category;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_user_can_list_own_categories_with_pagination_metadata(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->income()->create(['name' => 'Gaji']);
        Category::factory()->for($user)->expense()->create(['name' => 'Makan']);

        $response = $this->switchToUser($user)->getJson('/api/categories');

        $response->assertOk()
            ->assertJsonPath('message', 'Daftar kategori berhasil diambil.')
            ->assertJsonCount(2, 'data')
            ->assertJsonStructure([
                'message',
                'data' => [['id', 'name', 'type', 'created_at', 'updated_at']],
                'links' => ['first', 'last', 'prev', 'next'],
                'meta' => ['current_page', 'from', 'last_page', 'per_page', 'to', 'total'],
            ])
            ->assertJsonPath('meta.total', 2);

        $this->assertNotSame('income', $response->json('data.0.type'));
        $this->assertSame('expense', $response->json('data.0.type'));
    }

    public function test_categories_can_be_filtered_by_type(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->income()->create(['name' => 'Gaji']);
        Category::factory()->for($user)->expense()->create(['name' => 'Makan']);

        $this->switchToUser($user)
            ->getJson('/api/categories?type=income')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Gaji')
            ->assertJsonPath('data.0.type', 'income');

        $this->switchToUser($user)
            ->getJson('/api/categories?type=expense')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Makan');
    }

    public function test_category_list_validates_query_parameters(): void
    {
        $user = User::factory()->create();

        $this->switchToUser($user)
            ->getJson('/api/categories?type=transfer')
            ->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['type']);

        $this->switchToUser($user)
            ->getJson('/api/categories?per_page=101')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['per_page']);
    }

    public function test_category_list_supports_pagination(): void
    {
        $user = User::factory()->create();
        Category::factory()->count(3)->for($user)->expense()->sequence(
            ['name' => 'Belanja'],
            ['name' => 'Hiburan'],
            ['name' => 'Transportasi'],
        )->create();

        $this->switchToUser($user)
            ->getJson('/api/categories?per_page=2&page=1')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('meta.from', 1)
            ->assertJsonPath('meta.to', 2);

        $this->switchToUser($user)
            ->getJson('/api/categories?per_page=2&page=2')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.current_page', 2);
    }

    public function test_user_can_create_category_and_user_id_is_taken_from_session(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $response = $this->switchToUser($user)->postJson('/api/categories', [
            'name' => '  Makan Harian  ',
            'type' => 'expense',
            'user_id' => $otherUser->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('message', 'Kategori berhasil dibuat.')
            ->assertJsonPath('data.name', 'Makan Harian')
            ->assertJsonPath('data.type', 'expense')
            ->assertJsonStructure(['data' => ['id', 'name', 'type', 'created_at', 'updated_at']])
            ->assertHeader('Location');

        $this->assertDatabaseHas('categories', [
            'user_id' => $user->id,
            'name' => 'Makan Harian',
            'type' => 'expense',
        ]);
        $this->assertDatabaseMissing('categories', [
            'user_id' => $otherUser->id,
            'name' => 'Makan Harian',
        ]);
        $this->assertDatabaseCount('categories', 1);
    }

    public function test_category_creation_validates_name_and_type(): void
    {
        $user = User::factory()->create();

        $this->switchToUser($user)->postJson('/api/categories', [
            'name' => 'A',
            'type' => 'transfer',
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['name', 'type']);

        $this->switchToUser($user)->postJson('/api/categories', [
            'name' => str_repeat('a', 51),
            'type' => 'income',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);

        $this->switchToUser($user)->postJson('/api/categories', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'type']);

        $this->assertDatabaseCount('categories', 0);
    }

    public function test_category_name_is_unique_per_user_and_type_case_insensitively(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        Category::factory()->for($otherUser)->expense()->create(['name' => 'Makan']);

        $this->switchToUser($user)->postJson('/api/categories', [
            'name' => 'makan',
            'type' => 'expense',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);

        $this->switchToUser($user)->postJson('/api/categories', [
            'name' => 'Makan',
            'type' => 'income',
        ])->assertCreated();

        $this->assertDatabaseCount('categories', 3);
    }

    public function test_user_can_view_own_category(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->income()->create(['name' => 'Gaji']);

        $this->switchToUser($user)
            ->getJson('/api/categories/'.$category->id)
            ->assertOk()
            ->assertJsonPath('data.id', $category->id)
            ->assertJsonPath('data.name', 'Gaji')
            ->assertJsonPath('data.type', 'income');
    }

    public function test_user_can_update_own_category(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);

        $this->switchToUser($user)->putJson('/api/categories/'.$category->id, [
            'name' => 'Kuliner',
            'type' => 'expense',
        ])->assertOk()
            ->assertJsonPath('message', 'Kategori berhasil diperbarui.')
            ->assertJsonPath('data.name', 'Kuliner')
            ->assertJsonPath('data.type', 'expense');

        $this->assertDatabaseHas('categories', [
            'id' => $category->id,
            'name' => 'Kuliner',
            'type' => 'expense',
        ]);
    }

    public function test_user_can_change_category_type_when_it_has_no_transactions(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Bonus']);

        $this->switchToUser($user)->putJson('/api/categories/'.$category->id, [
            'name' => 'Bonus',
            'type' => 'income',
        ])->assertOk()
            ->assertJsonPath('data.type', 'income');
    }

    public function test_category_type_cannot_change_when_it_has_transactions(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        Transaction::forceCreate([
            'user_id' => $user->id,
            'category_id' => $category->id,
            'amount' => '25000.00',
            'description' => 'Makan siang',
            'date' => '2026-12-19',
        ]);

        $this->switchToUser($user)->putJson('/api/categories/'.$category->id, [
            'name' => 'Makan',
            'type' => 'income',
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['type']);

        $this->assertDatabaseHas('categories', [
            'id' => $category->id,
            'type' => 'expense',
        ]);
    }

    public function test_category_update_rejects_duplicate_name_excluding_itself(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Transportasi']);

        $this->switchToUser($user)->putJson('/api/categories/'.$category->id, [
            'name' => 'makan',
            'type' => 'expense',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);

        $this->switchToUser($user)->putJson('/api/categories/'.$category->id, [
            'name' => 'Transportasi',
            'type' => 'expense',
        ])->assertOk();
    }

    public function test_user_can_delete_category_without_transactions(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Hiburan']);

        $this->switchToUser($user)
            ->deleteJson('/api/categories/'.$category->id)
            ->assertNoContent();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_category_with_transactions_cannot_be_deleted(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transaction = Transaction::forceCreate([
            'user_id' => $user->id,
            'category_id' => $category->id,
            'amount' => '25000.00',
            'description' => 'Makan siang',
            'date' => '2026-12-19',
        ]);

        $this->switchToUser($user)
            ->deleteJson('/api/categories/'.$category->id)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'CATEGORY_IN_USE')
            ->assertJsonValidationErrors(['category']);

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
        $this->assertDatabaseHas('transactions', ['id' => $transaction->id]);
    }

    public function test_missing_category_returns_not_found_without_internal_details(): void
    {
        $user = User::factory()->create();

        $this->switchToUser($user)
            ->getJson('/api/categories/99999')
            ->assertNotFound()
            ->assertJsonPath('message', 'Data tidak ditemukan.')
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->switchToUser($user)
            ->putJson('/api/categories/99999', ['name' => 'Baru', 'type' => 'expense'])
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)
            ->putJson('/api/categories/99999', [])
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->switchToUser($user)
            ->deleteJson('/api/categories/99999')
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');
    }

    public function test_relationships_connect_user_categories_and_transactions(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transaction = Transaction::forceCreate([
            'user_id' => $user->id,
            'category_id' => $category->id,
            'amount' => '15000.50',
            'description' => 'Sarapan',
            'date' => '2026-12-19',
        ]);

        $this->assertTrue($user->categories()->whereKey($category->id)->exists());
        $this->assertTrue($user->transactions()->whereKey($transaction->id)->exists());
        $this->assertSame($user->id, $category->user->id);
        $this->assertSame($user->id, $transaction->user->id);
        $this->assertSame($category->id, $transaction->category->id);
        $this->assertSame('15000.50', $transaction->amount);
        $this->assertSame('2026-12-19', $transaction->date->toDateString());
    }
}
