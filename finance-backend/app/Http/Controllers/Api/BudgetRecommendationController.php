<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Budget\RecommendationRequest;
use App\Services\Budget\BudgetRecommendationService;
use Illuminate\Http\JsonResponse;

class BudgetRecommendationController extends Controller
{
    public function __construct(private readonly BudgetRecommendationService $recommendationService)
    {
    }

    public function store(RecommendationRequest $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);
        $validated = $request->validated();

        $recommendation = $this->recommendationService->recommend(
            $period,
            $validated['category_ids'],
            $validated['priority_category_ids'] ?? [],
        );

        return response()->json([
            'message' => 'Rekomendasi anggaran berhasil dihitung.',
            'data' => $recommendation,
        ]);
    }
}
