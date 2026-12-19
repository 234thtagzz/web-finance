<?php

namespace Tests\Feature\Transaction;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesUsers;
use Tests\TestCase;

class TransactionFilterTest extends TestCase
{
    use AuthenticatesUsers, RefreshDatabase;

    private User $user;

    private Category $incomeCategory;

    private Category $foodCategory;

    private Category $transportCategory;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->incomeCategory = Category::factory()->for($this->user)->income()->create(['name' => 'Gaji']);
        $this->foodCategory = Category::factory()->for($this->user)->expense()->create(['name' => 'Makan']);
        $this->transportCategory = Category::factory()->for($this->user)->expense()->create(['name' => 'Transportasi']);

        Transaction::forceCreate([
            'user_id' => $this->user->id,
            'category_id' => $this->incomeCategory->id,
            'amount' => '8000000.00',
            'description' => 'Gaji bulanan',
            'date' => '2026-01-15',
        ]);
        Transaction::forceCreate([
            'user_id' => $this->user->id,
            'category_id' => $this->foodCategory->id,
            'amount' => '45000.50',
            'description' => 'Makan siang kantor',
            'date' => '2026-02-20',
        ]);
        Transaction::forceCreate([
            'user_id' => $this->user->id,
            'category_id' => $this->transportCategory->id,
            'amount' => '20000.00',
            'description' => 'Bensin motor',
            'date' => '2025-12-31',
        ]);
        Transaction::forceCreate([
            'user_id' => $this->user->id,
            'category_id' => $this->foodCategory->id,
            'amount' => '30000.00',
            'description' => 'Makan malam',
            'date' => '2026-02-21',
        ]);
    }

    public function test_default_list_returns_own_transactions_sorted_by_date_descending_with_meta(): void
    {
        $other = User::factory()->create();
        $otherCategory = Category::factory()->for($other)->expense()->create();
        Transaction::forceCreate([
            'user_id' => $other->id,
            'category_id' => $otherCategory->id,
            'amount' => '999999.00',
            'description' => 'Makan rahasia orang lain',
            'date' => '2026-12-31',
        ]);

        $response = $this->switchToUser($this->user)->getJson('/api/transactions');

        $response->assertOk()
            ->assertJsonPath('message', 'Daftar transaksi berhasil diambil.')
            ->assertJsonCount(4, 'data')
            ->assertJsonPath('data.0.date', '2026-02-21')
            ->assertJsonPath('data.0.description', 'Makan malam')
            ->assertJsonPath('data.0.category.name', 'Makan')
            ->assertJsonStructure([
                'message',
                'data' => [[
                    'id', 'category_id', 'amount', 'description', 'date',
                    'category' => ['id', 'name', 'type', 'created_at', 'updated_at'],
                    'created_at', 'updated_at',
                ]],
                'links' => ['first', 'last', 'prev', 'next'],
                'meta' => ['current_page', 'from', 'last_page', 'per_page', 'to', 'total'],
            ])
            ->assertJsonPath('meta.total', 4)
            ->assertJsonPath('meta.per_page', 15)
            ->assertJsonMissingPath('data.0.user_id');
    }

    public function test_search_filters_description(): void
    {
        $response = $this->switchToUser($this->user)->getJson('/api/transactions?search=makan');

        $response->assertOk()->assertJsonCount(2, 'data');
        $descriptions = array_column($response->json('data'), 'description');
        $this->assertContains('Makan siang kantor', $descriptions);
        $this->assertContains('Makan malam', $descriptions);
    }

    public function test_filter_by_category_id(): void
    {
        $response = $this->switchToUser($this->user)
            ->getJson('/api/transactions?category_id='.$this->transportCategory->id);

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.category_id', $this->transportCategory->id)
            ->assertJsonPath('data.0.description', 'Bensin motor');
    }

    public function test_filter_by_transaction_type_through_category(): void
    {
        $income = $this->switchToUser($this->user)->getJson('/api/transactions?type=income');
        $income->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.category.type', 'income')
            ->assertJsonPath('data.0.description', 'Gaji bulanan');

        $expense = $this->switchToUser($this->user)->getJson('/api/transactions?type=expense');
        $expense->assertOk()->assertJsonCount(3, 'data');
        foreach ($expense->json('data') as $transaction) {
            $this->assertSame('expense', $transaction['category']['type']);
        }
    }

    public function test_filter_by_date_range_is_inclusive(): void
    {
        $response = $this->switchToUser($this->user)
            ->getJson('/api/transactions?start_date=2026-01-01&end_date=2026-02-20');

        $response->assertOk()->assertJsonCount(2, 'data');
        $dates = array_column($response->json('data'), 'date');
        $this->assertSame(['2026-02-20', '2026-01-15'], $dates);
    }

    public function test_filter_by_month_and_year(): void
    {
        $month = $this->switchToUser($this->user)->getJson('/api/transactions?month=2026-02');
        $month->assertOk()->assertJsonCount(2, 'data');
        $this->assertSame(['2026-02-21', '2026-02-20'], array_column($month->json('data'), 'date'));

        $year = $this->switchToUser($this->user)->getJson('/api/transactions?year=2026');
        $year->assertOk()->assertJsonCount(3, 'data');

        $lastYear = $this->switchToUser($this->user)->getJson('/api/transactions?year=2025');
        $lastYear->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.description', 'Bensin motor');
    }

    public function test_combined_filters(): void
    {
        $response = $this->switchToUser($this->user)->getJson(
            '/api/transactions?search=makan&category_id='.$this->foodCategory->id.'&type=expense&month=2026-02'
        );

        $response->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_sorting_by_amount_and_date(): void
    {
        $amountAsc = $this->switchToUser($this->user)
            ->getJson('/api/transactions?sort_by=amount&sort_direction=asc');
        $amountAsc->assertOk();
        $this->assertSame(
            ['20000.00', '30000.00', '45000.50', '8000000.00'],
            array_column($amountAsc->json('data'), 'amount'),
        );

        $amountDesc = $this->switchToUser($this->user)
            ->getJson('/api/transactions?sort_by=amount&sort_direction=desc');
        $amountDesc->assertOk();
        $this->assertSame(
            ['8000000.00', '45000.50', '30000.00', '20000.00'],
            array_column($amountDesc->json('data'), 'amount'),
        );

        $dateAsc = $this->switchToUser($this->user)
            ->getJson('/api/transactions?sort_by=date&sort_direction=asc');
        $dateAsc->assertOk();
        $this->assertSame(
            ['2025-12-31', '2026-01-15', '2026-02-20', '2026-02-21'],
            array_column($dateAsc->json('data'), 'date'),
        );
    }

    public function test_pagination_returns_expected_pages_and_links(): void
    {
        $first = $this->switchToUser($this->user)
            ->getJson('/api/transactions?per_page=2&page=1');

        $first->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.total', 4)
            ->assertJsonPath('meta.from', 1)
            ->assertJsonPath('meta.to', 2);
        $this->assertNotNull($first->json('links.next'));
        $this->assertNull($first->json('links.prev'));

        $second = $this->switchToUser($this->user)
            ->getJson('/api/transactions?per_page=2&page=2');

        $second->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.from', 3)
            ->assertJsonPath('meta.to', 4);
        $this->assertNull($second->json('links.next'));
        $this->assertNotNull($second->json('links.prev'));

        $beyond = $this->switchToUser($this->user)
            ->getJson('/api/transactions?per_page=2&page=5');

        $beyond->assertOk()->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.total', 4);
    }

    public function test_invalid_filter_values_are_rejected(): void
    {
        $cases = [
            'category_id=abc' => 'category_id',
            'type=transfer' => 'type',
            'start_date=19-12-2026' => 'start_date',
            'end_date=2026-13-01' => 'end_date',
            'month=2026-13' => 'month',
            'month=12-2026' => 'month',
            'year=abc' => 'year',
            'year=1800' => 'year',
            'sort_by=description' => 'sort_by',
            'sort_direction=random' => 'sort_direction',
            'page=0' => 'page',
            'per_page=0' => 'per_page',
            'per_page=101' => 'per_page',
        ];

        foreach ($cases as $query => $field) {
            $this->app['auth']->forgetGuards();

            $this->switchToUser($this->user)
                ->getJson('/api/transactions?'.$query)
                ->assertUnprocessable()
                ->assertJsonPath('code', 'VALIDATION_ERROR')
                ->assertJsonValidationErrors([$field]);
        }
    }

    public function test_end_date_before_start_date_is_rejected(): void
    {
        $this->switchToUser($this->user)
            ->getJson('/api/transactions?start_date=2026-02-01&end_date=2026-01-01')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['end_date']);
    }
}
