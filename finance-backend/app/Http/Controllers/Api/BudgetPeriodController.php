<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BudgetPeriod\ListBudgetPeriodsRequest;
use App\Http\Requests\BudgetPeriod\StoreBudgetPeriodRequest;
use App\Http\Requests\BudgetPeriod\UpdateBudgetPeriodRequest;
use App\Http\Resources\BudgetPeriodResource;
use App\Services\Budget\BudgetPeriodService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class BudgetPeriodController extends Controller
{
    public function __construct(private readonly BudgetPeriodService $periodService)
    {
    }

    public function index(ListBudgetPeriodsRequest $request): JsonResponse
    {
        $filters = $request->validated();

        $query = $request->user()->budgetPeriods()
            ->withCount('budgets')
            ->orderBy($filters['sort_by'] ?? 'start_date', $filters['sort_direction'] ?? 'desc')
            ->orderBy('id', 'desc');

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $periods = $query
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();

        return BudgetPeriodResource::collection($periods)
            ->additional(['message' => 'Daftar periode anggaran berhasil diambil.'])
            ->response();
    }

    public function store(StoreBudgetPeriodRequest $request): JsonResponse
    {
        $period = $this->periodService->create($request->user(), $request->validated());

        return response()->json([
            'message' => 'Periode anggaran berhasil dibuat.',
            'data' => (new BudgetPeriodResource($period->loadCount('budgets')))->resolve($request),
        ], 201)->header('Location', url('/api/budget-periods/'.$period->id));
    }

    public function show(Request $request, int $id): BudgetPeriodResource
    {
        $period = $request->user()->budgetPeriods()->withCount('budgets')->findOrFail($id);

        return new BudgetPeriodResource($period);
    }

    public function update(UpdateBudgetPeriodRequest $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $period = $this->periodService->update($period, $request->validated());

        return response()->json([
            'message' => 'Periode anggaran berhasil diperbarui.',
            'data' => (new BudgetPeriodResource($period->loadCount('budgets')))->resolve($request),
        ]);
    }

    public function destroy(Request $request, int $id): Response
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $this->periodService->delete($period);

        return response()->noContent();
    }

    public function approve(Request $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $period = $this->periodService->approve($period);

        return response()->json([
            'message' => 'Rencana anggaran berhasil disetujui.',
            'data' => (new BudgetPeriodResource($period->loadCount('budgets')))->resolve($request),
        ]);
    }

    public function activate(Request $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $period = $this->periodService->activate($request->user(), $period);

        return response()->json([
            'message' => 'Periode anggaran berhasil diaktifkan.',
            'data' => (new BudgetPeriodResource($period->loadCount('budgets')))->resolve($request),
        ]);
    }

    public function complete(Request $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $period = $this->periodService->complete($period);

        return response()->json([
            'message' => 'Periode anggaran berhasil diselesaikan.',
            'data' => (new BudgetPeriodResource($period->loadCount('budgets')))->resolve($request),
        ]);
    }
}
