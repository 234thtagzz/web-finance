<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => Str::title(fake()->unique()->words(2, true)),
            'type' => Category::TYPE_EXPENSE,
        ];
    }

    public function income(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => Category::TYPE_INCOME,
        ]);
    }

    public function expense(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => Category::TYPE_EXPENSE,
        ]);
    }
}
