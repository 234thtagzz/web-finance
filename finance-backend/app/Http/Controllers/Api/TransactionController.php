<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transaction\ListTransactionsRequest;
use App\Http\Requests\Transaction\StoreTransactionRequest;
use App\Http\Requests\Transaction\UpdateTransactionRequest;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class TransactionController extends Controller
{
    public function index(ListTransactionsRequest $request): JsonResponse
    {
        $filters = $request->validated();

        $query = Transaction::query()
            ->where('user_id', $request->user()->id)
            ->with('category');

        $this->applyFilters($query, $filters);

        $sortBy = $filters['sort_by'] ?? 'date';
        $sortDirection = $filters['sort_direction'] ?? 'desc';

        $transactions = $query
            ->orderBy($sortBy, $sortDirection)
            ->orderBy('id', 'desc')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();

        return TransactionResource::collection($transactions)
            ->additional(['message' => 'Daftar transaksi berhasil diambil.'])
            ->response();
    }

    public function store(StoreTransactionRequest $request): JsonResponse
    {
        $transaction = $request->user()->transactions()->create($request->validated());
        $transaction->load('category');

        return response()->json([
            'message' => 'Transaksi berhasil dibuat.',
            'data' => (new TransactionResource($transaction))->resolve($request),
        ], 201)->header('Location', url('/api/transactions/'.$transaction->id));
    }

    public function show(Request $request, int $id): TransactionResource
    {
        $transaction = $request->user()->transactions()->with('category')->findOrFail($id);

        return new TransactionResource($transaction);
    }

    public function update(UpdateTransactionRequest $request, int $id): JsonResponse
    {
        $transaction = $request->user()->transactions()->findOrFail($id);
        $transaction->update($request->validated());
        $transaction->unsetRelation('category');
        $transaction->load('category');

        return response()->json([
            'message' => 'Transaksi berhasil diperbarui.',
            'data' => (new TransactionResource($transaction))->resolve($request),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse|Response
    {
        $transaction = $request->user()->transactions()->findOrFail($id);
        $transaction->delete();

        return response()->noContent();
    }

    /**
     * @param  Builder<Transaction>  $query
     * @param  array<string, mixed>  $filters
     */
    private function applyFilters(Builder $query, array $filters): void
    {
        if (! empty($filters['search'])) {
            $query->where('description', 'like', '%'.$filters['search'].'%');
        }

        if (! empty($filters['category_id'])) {
            $query->where('category_id', (int) $filters['category_id']);
        }

        if (! empty($filters['type'])) {
            $query->whereHas('category', function (Builder $categoryQuery) use ($filters): void {
                $categoryQuery->where('type', $filters['type']);
            });
        }

        if (! empty($filters['start_date'])) {
            $query->whereDate('date', '>=', $filters['start_date']);
        }

        if (! empty($filters['end_date'])) {
            $query->whereDate('date', '<=', $filters['end_date']);
        }

        if (! empty($filters['month'])) {
            [$year, $month] = explode('-', $filters['month']);

            $query->whereYear('date', (int) $year)->whereMonth('date', (int) $month);
        }

        if (! empty($filters['year'])) {
            $query->whereYear('date', (int) $filters['year']);
        }
    }
}
