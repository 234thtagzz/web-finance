<?php

namespace Tests\Feature\Category;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class CategoryIsolationTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_user_cannot_see_another_users_categories_in_list(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        Category::factory()->for($owner)->expense()->create(['name' => 'Rahasia Pemilik']);
        Category::factory()->for($intruder)->expense()->create(['name' => 'Milik Penyusup']);

        $response = $this->switchToUser($intruder)->getJson('/api/categories');

        $response->assertOk()->assertJsonCount(1, 'data');
        $this->assertSame('Milik Penyusup', $response->json('data.0.name'));
        $this->assertSame($intruder->id, Category::query()->where('name', 'Milik Penyusup')->value('user_id'));
    }

    public function test_user_cannot_view_update_or_delete_another_users_category(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $category = Category::factory()->for($owner)->income()->create(['name' => 'Gaji Pemilik']);
        $headers = $this->bearerHeaders($intruder);

        $this->withHeaders($headers)->getJson('/api/categories/'.$category->id)
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND')
            ->assertJsonPath('message', 'Data tidak ditemukan.');

        $this->app['auth']->forgetGuards();

        $this->withHeaders($headers)->putJson('/api/categories/'.$category->id, [
            'name' => 'Diubah Penyusup',
            'type' => 'income',
        ])->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->withHeaders($headers)->putJson('/api/categories/'.$category->id, [])
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->app['auth']->forgetGuards();

        $this->withHeaders($headers)->deleteJson('/api/categories/'.$category->id)
            ->assertNotFound()
            ->assertJsonPath('code', 'NOT_FOUND');

        $this->assertDatabaseHas('categories', [
            'id' => $category->id,
            'user_id' => $owner->id,
            'name' => 'Gaji Pemilik',
        ]);
    }

    public function test_visitor_cannot_access_category_endpoints_without_valid_token(): void
    {
        $owner = User::factory()->create();
        $category = Category::factory()->for($owner)->expense()->create(['name' => 'Makan']);

        $this->getJson('/api/categories')
            ->assertUnauthorized()
            ->assertJsonPath('code', 'UNAUTHENTICATED');

        $this->getJson('/api/categories/'.$category->id)
            ->assertUnauthorized()
            ->assertJsonPath('code', 'UNAUTHENTICATED');

        $this->postJson('/api/categories', ['name' => 'Baru', 'type' => 'expense'])
            ->assertUnauthorized();

        $this->putJson('/api/categories/'.$category->id, ['name' => 'Baru', 'type' => 'expense'])
            ->assertUnauthorized();

        $this->deleteJson('/api/categories/'.$category->id)
            ->assertUnauthorized();

        $this->withHeader('Authorization', 'Bearer token-tidak-valid')
            ->getJson('/api/categories')
            ->assertUnauthorized()
            ->assertJsonPath('code', 'UNAUTHENTICATED');

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_another_user_with_same_category_name_does_not_block_creation(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        Category::factory()->for($owner)->expense()->create(['name' => 'Makan']);

        $this->switchToUser($other)->postJson('/api/categories', [
            'name' => 'Makan',
            'type' => 'expense',
        ])->assertCreated();

        $this->assertDatabaseHas('categories', [
            'user_id' => $other->id,
            'name' => 'Makan',
        ]);
    }
}
