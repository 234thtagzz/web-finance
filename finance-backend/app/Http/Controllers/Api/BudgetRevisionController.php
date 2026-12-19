<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BudgetRevisionResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BudgetRevisionController extends Controller
{
    public function index(Request $request, int $id): JsonResponse
    {
        $period = $request->user()->budgetPeriods()->findOrFail($id);

        $revisions = $period->revisions()
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString();

        return BudgetRevisionResource::collection($revisions)
            ->additional(['message' => 'Riwayat perubahan anggaran berhasil diambil.'])
            ->response();
    }
}
