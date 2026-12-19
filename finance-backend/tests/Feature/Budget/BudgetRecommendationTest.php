<?php

namespace Tests\Feature\Budget;

use App\Models\Budget;
use App\Models\BudgetPeriod;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Http;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class BudgetRecommendationTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    public function test_recommendations_use_equal_estimate_when_no_history_exists_and_do_not_persist_budgets(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '600000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $response = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$transport->id, $food->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('message', 'Rekomendasi anggaran berhasil dihitung.')
            ->assertJsonPath('data.budget_period_id', $period->id)
            ->assertJsonPath('data.initial_amount', '600000.00')
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '600000.00')
            ->assertJsonPath('data.total_recommended', '600000.00')
            ->assertJsonPath('data.unallocated_amount', '0.00')
            ->assertJsonPath('data.data_source', 'estimate')
            ->assertJsonPath('data.history_period_count', 0)
            ->assertJsonPath('data.already_allocated_categories', [])
            ->assertJsonPath('data.categories.0.category_id', $food->id)
            ->assertJsonPath('data.categories.0.recommended_amount', '300000.00')
            ->assertJsonPath('data.categories.0.priority', false)
            ->assertJsonPath('data.categories.0.data_source', 'estimate')
            ->assertJsonPath('data.categories.0.confidence', 'low')
            ->assertJsonPath('data.categories.1.category_id', $transport->id)
            ->assertJsonPath('data.categories.1.recommended_amount', '300000.00');

        $this->assertDatabaseCount('budgets', 0);

        $second = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$transport->id, $food->id],
        ]);
        $this->assertSame($response->json('data'), $second->json('data'));
    }

    public function test_priority_categories_receive_double_weight_in_estimate_mode(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '1000000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $response = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
            'priority_category_ids' => [$food->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.categories.0.category_id', $food->id)
            ->assertJsonPath('data.categories.0.priority', true)
            ->assertJsonPath('data.categories.0.recommended_amount', '666666.67')
            ->assertJsonPath('data.categories.1.category_id', $transport->id)
            ->assertJsonPath('data.categories.1.priority', false)
            ->assertJsonPath('data.categories.1.recommended_amount', '333333.33')
            ->assertJsonPath('data.total_recommended', '1000000.00')
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '1000000.00')
            ->assertJsonPath('data.unallocated_amount', '0.00')
            ->assertJsonPath('data.already_allocated_categories', []);
    }

    public function test_recommendations_use_completed_historical_periods_when_relevant_data_exists(): void
    {
        $user = User::factory()->create();
        $historyPeriod = BudgetPeriod::factory()->for($user)->completed()->create([
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-31',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);
        $income = Category::factory()->for($user)->income()->create(['name' => 'Gaji']);

        $this->createTransactionFor($user, [
            'category_id' => $food->id,
            'amount' => '300000.00',
            'date' => '2026-10-10',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $transport->id,
            'amount' => '100000.00',
            'date' => '2026-10-11',
        ]);
        $this->createTransactionFor($user, [
            'category_id' => $income->id,
            'amount' => '900000.00',
            'date' => '2026-10-01',
        ]);

        $current = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '400000.00',
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$current->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.data_source', 'historical')
            ->assertJsonPath('data.history_period_count', 1)
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '400000.00')
            ->assertJsonPath('data.categories.0.recommended_amount', '300000.00')
            ->assertJsonPath('data.categories.0.data_source', 'historical')
            ->assertJsonPath('data.categories.0.confidence', 'medium')
            ->assertJsonPath('data.categories.1.recommended_amount', '100000.00')
            ->assertJsonPath('data.already_allocated_categories', []);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$current->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
            'priority_category_ids' => [$transport->id],
        ])->assertOk()
            ->assertJsonPath('data.categories.0.recommended_amount', '240000.00')
            ->assertJsonPath('data.categories.1.recommended_amount', '160000.00')
            ->assertJsonPath('data.categories.1.priority', true)
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '400000.00');

        $this->assertDatabaseCount('budgets', 0);
    }

    public function test_completed_history_without_selected_spending_falls_back_to_estimate(): void
    {
        $user = User::factory()->create();
        BudgetPeriod::factory()->for($user)->completed()->create([
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-31',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);
        $current = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '200000.00',
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$current->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.data_source', 'estimate')
            ->assertJsonPath('data.history_period_count', 1)
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '200000.00')
            ->assertJsonPath('data.categories.0.recommended_amount', '100000.00')
            ->assertJsonPath('data.categories.1.recommended_amount', '100000.00');
    }

    public function test_recommendation_preserves_decimal_precision_for_uneven_totals(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000.01',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.categories.0.recommended_amount', '50000.01')
            ->assertJsonPath('data.categories.1.recommended_amount', '50000.00')
            ->assertJsonPath('data.total_recommended', '100000.01')
            ->assertJsonPath('data.unallocated_amount', '0.00')
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '100000.01');
    }

    public function test_recommendation_validates_categories_priority_and_ownership(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
        ]);
        $food = Category::factory()->for($user)->expense()->create();
        $transport = Category::factory()->for($user)->expense()->create();
        $income = Category::factory()->for($user)->income()->create();
        $foreign = Category::factory()->for($otherUser)->expense()->create();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category_ids']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$income->id, $foreign->id],
        ])->assertUnprocessable()->assertJsonValidationErrors(['category_ids.0', 'category_ids.1']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id],
            'priority_category_ids' => [$transport->id],
        ])->assertUnprocessable()->assertJsonValidationErrors(['priority_category_ids']);

        $this->switchToUser($otherUser)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id],
        ])->assertNotFound();

        $this->assertDatabaseCount('budgets', 0);
    }

    public function test_recommendations_are_only_available_for_draft_periods(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->active()->create();
        $food = Category::factory()->for($user)->expense()->create();

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id],
        ])->assertUnprocessable()->assertJsonPath('code', 'PERIOD_NOT_DRAFT');

        $this->assertDatabaseCount('budgets', 0);
    }

    public function test_recommendations_use_ai_analysis_and_calculated_amounts_when_configured(): void
    {
        $this->configureAi();
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '600000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        Http::fake([
            'https://ai.test/v1/chat/completions' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'summary' => 'AI memprioritaskan kebutuhan makan dan menyisakan dana.',
                            'categories' => [
                                [
                                    'category_id' => $food->id,
                                    'recommended_amount' => '250000',
                                    'reason' => 'Kategori prioritas dengan kebutuhan harian tertinggi.',
                                    'confidence' => 'high',
                                ],
                                [
                                    'category_id' => $transport->id,
                                    'recommended_amount' => '150000.50',
                                    'reason' => 'Biaya mobilitas dihitung lebih rendah dari makan.',
                                    'confidence' => 'medium',
                                ],
                            ],
                        ]),
                    ],
                ]],
            ], 200),
        ]);

        $response = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
            'priority_category_ids' => [$food->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.budget_period_id', $period->id)
            ->assertJsonPath('data.initial_amount', '600000.00')
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '600000.00')
            ->assertJsonPath('data.total_recommended', '400000.50')
            ->assertJsonPath('data.unallocated_amount', '199999.50')
            ->assertJsonPath('data.data_source', 'ai')
            ->assertJsonPath('data.summary', 'AI memprioritaskan kebutuhan makan dan menyisakan dana.')
            ->assertJsonPath('data.history_period_count', 0)
            ->assertJsonPath('data.already_allocated_categories', [])
            ->assertJsonPath('data.categories.0.category_id', $food->id)
            ->assertJsonPath('data.categories.0.recommended_amount', '250000.00')
            ->assertJsonPath('data.categories.0.priority', true)
            ->assertJsonPath('data.categories.0.data_source', 'ai')
            ->assertJsonPath('data.categories.0.confidence', 'high')
            ->assertJsonPath('data.categories.0.recommendation_reason', 'Kategori prioritas dengan kebutuhan harian tertinggi.')
            ->assertJsonPath('data.categories.1.category_id', $transport->id)
            ->assertJsonPath('data.categories.1.recommended_amount', '150000.50')
            ->assertJsonPath('data.categories.1.priority', false)
            ->assertJsonPath('data.categories.1.data_source', 'ai')
            ->assertJsonPath('data.categories.1.confidence', 'medium')
            ->assertJsonPath('data.categories.1.recommendation_reason', 'Biaya mobilitas dihitung lebih rendah dari makan.');

        $this->assertDatabaseCount('budgets', 0);

        Http::assertSent(function (ClientRequest $request) use ($user, $food): bool {
            $body = $request->data();
            $context = json_decode($body['messages'][1]['content'], true);

            return $request->url() === 'https://ai.test/v1/chat/completions'
                && $request->hasHeader('Authorization', 'Bearer test-ai-key')
                && $body['model'] === 'test-model'
                && $context['period']['initial_amount'] === '600000.00'
                && $context['categories'][0]['category_id'] === $food->id
                && $context['categories'][0]['priority'] === true
                && ! str_contains($body['messages'][1]['content'], $user->email);
        });
    }

    public function test_ai_recommendation_over_allocation_is_scaled_to_initial_amount_by_server(): void
    {
        $this->configureAi();
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '100000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create();
        $transport = Category::factory()->for($user)->expense()->create();

        Http::fake([
            'https://ai.test/v1/chat/completions' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'summary' => 'AI mengusulkan dua kategori sama besar.',
                            'categories' => [
                                [
                                    'category_id' => $food->id,
                                    'recommended_amount' => '80000.00',
                                    'reason' => 'Usulan AI untuk makan.',
                                    'confidence' => 'high',
                                ],
                                [
                                    'category_id' => $transport->id,
                                    'recommended_amount' => '80000.00',
                                    'reason' => 'Usulan AI untuk transportasi.',
                                    'confidence' => 'high',
                                ],
                            ],
                        ]),
                    ],
                ]],
            ], 200),
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.data_source', 'ai')
            ->assertJsonPath('data.total_recommended', '100000.00')
            ->assertJsonPath('data.unallocated_amount', '0.00')
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '100000.00')
            ->assertJsonPath('data.categories.0.recommended_amount', '50000.00')
            ->assertJsonPath('data.categories.1.recommended_amount', '50000.00');
    }

    public function test_recommendations_fall_back_when_ai_request_fails(): void
    {
        $this->configureAi();
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '600000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create();
        $transport = Category::factory()->for($user)->expense()->create();

        Http::fake([
            'https://ai.test/v1/chat/completions' => Http::response(['error' => 'unavailable'], 500),
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.data_source', 'estimate')
            ->assertJsonPath('data.summary', null)
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '600000.00')
            ->assertJsonPath('data.total_recommended', '600000.00')
            ->assertJsonPath('data.categories.0.recommended_amount', '300000.00')
            ->assertJsonPath('data.categories.1.recommended_amount', '300000.00');
    }

    public function test_recommendations_fall_back_when_ai_response_is_invalid(): void
    {
        $this->configureAi();
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '600000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create();
        $transport = Category::factory()->for($user)->expense()->create();

        Http::fake([
            'https://ai.test/v1/chat/completions' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'summary' => 'Respons tidak lengkap.',
                            'categories' => [
                                [
                                    'category_id' => $food->id,
                                    'recommended_amount' => '12,000',
                                    'reason' => 'Nominal tidak valid.',
                                    'confidence' => 'high',
                                ],
                            ],
                        ]),
                    ],
                ]],
            ], 200),
        ]);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ])->assertOk()
            ->assertJsonPath('data.data_source', 'estimate')
            ->assertJsonPath('data.summary', null)
            ->assertJsonPath('data.allocated_amount', '0.00')
            ->assertJsonPath('data.remaining_amount', '600000.00')
            ->assertJsonPath('data.categories.0.data_source', 'estimate')
            ->assertJsonPath('data.categories.0.confidence', 'low');
    }

    public function test_ai_recommendation_respects_existing_allocations_and_uses_remaining_funds(): void
    {
        $this->configureAi();
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '1000000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        // Makan sudah dialokasi sebesar Rp 400.000 secara manual
        Budget::factory()->create([
            'budget_period_id' => $period->id,
            'category_id' => $food->id,
            'planned_amount' => '400000.00',
        ]);

        Http::fake([
            'https://ai.test/v1/chat/completions' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'summary' => 'Sisa dana dialokasikan untuk transportasi.',
                            'categories' => [
                                [
                                    'category_id' => $transport->id,
                                    'recommended_amount' => '300000.00',
                                    'reason' => 'Sisa dana setelah alokasi makan.',
                                    'confidence' => 'high',
                                ],
                            ],
                        ]),
                    ],
                ]],
            ], 200),
        ]);

        $response = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.data_source', 'ai')
            ->assertJsonPath('data.initial_amount', '1000000.00')
            ->assertJsonPath('data.allocated_amount', '400000.00')
            ->assertJsonPath('data.remaining_amount', '600000.00')
            ->assertJsonPath('data.total_recommended', '300000.00')
            ->assertJsonPath('data.unallocated_amount', '300000.00')
            ->assertJsonPath('data.summary', 'Sisa dana dialokasikan untuk transportasi.')
            ->assertJsonPath('data.already_allocated_categories.0.category_id', $food->id)
            ->assertJsonPath('data.already_allocated_categories.0.category_name', 'Makan')
            ->assertJsonPath('data.already_allocated_categories.0.planned_amount', '400000.00')
            ->assertJsonPath('data.categories.0.category_id', $transport->id)
            ->assertJsonPath('data.categories.0.recommended_amount', '300000.00')
            ->assertJsonPath('data.categories.0.data_source', 'ai')
            ->assertJsonPath('data.categories.0.confidence', 'high');

        // Makan tidak termasuk dalam rekomendasi karena sudah dialokasi
        $categoryIds = collect($response->json('data.categories'))->pluck('category_id');
        $this->assertFalse($categoryIds->contains($food->id));
        $this->assertTrue($categoryIds->contains($transport->id));

        $this->assertDatabaseCount('budgets', 1);
    }

    public function test_deterministic_recommendation_respects_existing_allocations_and_uses_remaining_funds(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '600000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);
        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        // Makan sudah dialokasi sebesar Rp 200.000
        Budget::factory()->create([
            'budget_period_id' => $period->id,
            'category_id' => $food->id,
            'planned_amount' => '200000.00',
        ]);

        $response = $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$food->id, $transport->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.data_source', 'estimate')
            ->assertJsonPath('data.allocated_amount', '200000.00')
            ->assertJsonPath('data.remaining_amount', '400000.00')
            ->assertJsonPath('data.total_recommended', '400000.00')
            ->assertJsonPath('data.unallocated_amount', '0.00')
            ->assertJsonPath('data.already_allocated_categories.0.category_id', $food->id)
            ->assertJsonPath('data.already_allocated_categories.0.planned_amount', '200000.00')
            ->assertJsonPath('data.categories.0.category_id', $transport->id)
            ->assertJsonPath('data.categories.0.recommended_amount', '400000.00');

        $categoryIds = collect($response->json('data.categories'))->pluck('category_id');
        $this->assertFalse($categoryIds->contains($food->id));
    }

    public function test_recommendation_rejects_when_no_remaining_funds(): void
    {
        $user = User::factory()->create();
        $period = BudgetPeriod::factory()->for($user)->create([
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'initial_amount' => '500000.00',
        ]);
        $food = Category::factory()->for($user)->expense()->create(['name' => 'Makan']);

        // Dana awal sudah teralokasi penuh
        Budget::factory()->create([
            'budget_period_id' => $period->id,
            'category_id' => $food->id,
            'planned_amount' => '500000.00',
        ]);

        $transport = Category::factory()->for($user)->expense()->create(['name' => 'Transport']);

        $this->switchToUser($user)->postJson('/api/budget-periods/'.$period->id.'/recommendations', [
            'category_ids' => [$transport->id],
        ])->assertUnprocessable()->assertJsonPath('code', 'NO_REMAINING_FUNDS');

        $this->assertDatabaseCount('budgets', 1);
    }

    private function configureAi(): void
    {
        config()->set('services.ai.enabled', true);
        config()->set('services.ai.base_url', 'https://ai.test/v1');
        config()->set('services.ai.api_key', 'test-ai-key');
        config()->set('services.ai.model', 'test-model');
        config()->set('services.ai.timeout', 5);
    }
}
