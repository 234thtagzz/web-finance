<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_login_with_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ]);

        $response->assertOk()
            ->assertJsonPath('message', 'Login berhasil.')
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonMissingPath('data.user.password')
            ->assertJsonStructure([
                'message',
                'data' => [
                    'user' => ['id', 'name', 'email', 'email_verified_at', 'created_at', 'updated_at'],
                    'token',
                    'token_type',
                    'expires_in',
                    'expires_at',
                ],
            ]);

        $this->assertDatabaseCount('personal_access_tokens', 1);

        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$response->json('data.token'))
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);
    }

    public function test_login_rejects_invalid_password_with_generic_message(): void
    {
        User::factory()->create([
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ]);

        $this->postJson('/api/login', [
            'email' => 'budi@example.com',
            'password' => 'salah-sekali123',
        ])->assertUnauthorized()
            ->assertJsonPath('code', 'INVALID_CREDENTIALS')
            ->assertJsonPath('message', 'Email atau kata sandi salah.');

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_login_does_not_reveal_whether_email_exists(): void
    {
        User::factory()->create([
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ]);

        $existing = $this->postJson('/api/login', [
            'email' => 'budi@example.com',
            'password' => 'salah-sekali123',
        ]);

        $unknown = $this->postJson('/api/login', [
            'email' => 'tidak-ada@example.com',
            'password' => 'salah-sekali123',
        ]);

        $existing->assertUnauthorized();
        $unknown->assertUnauthorized();
        $this->assertSame($existing->json('message'), $unknown->json('message'));
        $this->assertSame($existing->json('code'), $unknown->json('code'));
    }

    public function test_login_validation_errors_are_returned(): void
    {
        $this->postJson('/api/login', [
            'email' => 'bukan-email',
            'password' => '',
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_login_is_rate_limited(): void
    {
        User::factory()->create([
            'email' => 'budi@example.com',
            'password' => 'rahasia123',
        ]);

        $credentials = [
            'email' => 'budi@example.com',
            'password' => 'salah-sekali123',
        ];

        for ($attempt = 1; $attempt <= 10; $attempt++) {
            $this->postJson('/api/login', $credentials)->assertUnauthorized();
        }

        $this->postJson('/api/login', $credentials)
            ->assertTooManyRequests()
            ->assertJsonPath('code', 'TOO_MANY_REQUESTS')
            ->assertHeader('Retry-After');
    }
}
