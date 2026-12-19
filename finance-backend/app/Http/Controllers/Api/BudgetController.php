<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Budget\ListBudgetsRequest;
use App\Http\Requests\Budget\StoreBudgetRequest;
use App\Http\Requests\Budget\UpdateBudgetRequest;
use App\Http\Resources\BudgetResource;
use App\Services\Budget\BudgetAllocationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class BudgetController extends Controller
{
    public function __construct(private readonly BudgetAllocationService $allocationService)
    {
    }

    public function index(ListBudgetsRequest $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $filters = $request->validated();

        $budgets = $period->budgets()
            ->with('category')
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 50))
            ->withQueryString();

        return BudgetResource::collection($budgets)
            ->additional(['message' => 'Daftar alokasi anggaran berhasil diambil.'])
            ->response();
    }

    public function store(StoreBudgetRequest $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $budget = $this->allocationService->create($period, $request->validated());

        return response()->json([
            'message' => 'Alokasi anggaran berhasil ditambahkan.',
            'data' => (new BudgetResource($budget))->resolve($request),
        ], 201)->header('Location', url('/api/budget-periods/'.$period->id.'/budgets/'.$budget->id));
    }

    public function update(UpdateBudgetRequest $request, int $id, int $budgetId): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $budget = $period->budgets()->findOrFail($budgetId);
        $budget = $this->allocationService->update($period, $budget, $request->validated());

        return response()->json([
            'message' => 'Alokasi anggaran berhasil diperbarui.',
            'data' => (new BudgetResource($budget))->resolve($request),
        ]);
    }

    public function destroy(Request $request, int $id, int $budgetId): Response
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $budget = $period->budgets()->findOrFail($budgetId);
        $this->allocationService->delete($period, $budget);

        return response()->noContent();
    }
}
