<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TokenExpirationTest extends TestCase
{
    use RefreshDatabase;

    public function test_token_is_valid_before_expiration(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test-token', ['*'], now()->addMinutes(1440))->plainTextToken;

        $this->travel(1439)->minutes();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/user')
            ->assertOk();
    }

    public function test_token_is_rejected_after_expiration(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test-token', ['*'], now()->addMinutes(1440))->plainTextToken;

        $this->travel(1441)->minutes();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/user')
            ->assertUnauthorized()
            ->assertJsonPath('code', 'UNAUTHENTICATED');
    }

    public function test_issued_login_token_expires_using_configured_duration(): void
    {
        $user = User::factory()->create([
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ])->assertOk();

        $this->assertSame(1440 * 60, $response->json('data.expires_in'));
        $this->assertNotNull($response->json('data.expires_at'));

        $token = $response->json('data.token');

        $this->travel(1441)->minutes();
        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/user')
            ->assertUnauthorized();
    }
}
