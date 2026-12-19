<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BudgetPeriodResource;
use App\Services\Budget\BudgetMonitoringService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BudgetSummaryController extends Controller
{
    public function __construct(private readonly BudgetMonitoringService $monitoringService)
    {
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $summary = $this->monitoringService->summary($period);

        return response()->json([
            'message' => 'Ringkasan periode anggaran berhasil diambil.',
            'data' => array_merge(
                ['period' => (new BudgetPeriodResource($period))->resolve($request)],
                $summary,
            ),
        ]);
    }
}
