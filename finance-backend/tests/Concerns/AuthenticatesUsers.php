<?php

namespace Tests\Concerns;

use App\Models\User;

trait AuthenticatesUsers
{
    /**
     * @return array<string, string>
     */
    protected function bearerHeaders(User $user): array
    {
        return [
            'Authorization' => 'Bearer '.$user->createToken('test-token')->plainTextToken,
        ];
    }

    protected function switchToUser(User $user): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeaders($this->bearerHeaders($user));
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    protected function createTransactionFor(User $user, array $overrides = []): \App\Models\Transaction
    {
        $category = \App\Models\Category::factory()->for($user)->create();

        return \App\Models\Transaction::forceCreate([
            'user_id' => $user->id,
            'category_id' => $category->id,
            'amount' => '100000.00',
            'description' => 'Transaksi contoh',
            'date' => '2026-12-19',
            ...$overrides,
        ]);
    }
}
