<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BudgetController;
use App\Http\Controllers\Api\BudgetPeriodController;
use App\Http\Controllers\Api\BudgetRecommendationController;
use App\Http\Controllers\Api\BudgetRevisionController;
use App\Http\Controllers\Api\BudgetSummaryController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [UserController::class, 'show']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('throttle:finance')->group(function () {
        Route::get('/categories', [CategoryController::class, 'index']);
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::get('/categories/{id}', [CategoryController::class, 'show'])->whereNumber('id');
        Route::put('/categories/{id}', [CategoryController::class, 'update'])->whereNumber('id');
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])->whereNumber('id');

        Route::get('/transactions', [TransactionController::class, 'index']);
        Route::post('/transactions', [TransactionController::class, 'store']);
        Route::get('/transactions/{id}', [TransactionController::class, 'show'])->whereNumber('id');
        Route::put('/transactions/{id}', [TransactionController::class, 'update'])->whereNumber('id');
        Route::delete('/transactions/{id}', [TransactionController::class, 'destroy'])->whereNumber('id');

        Route::get('/budget-periods', [BudgetPeriodController::class, 'index']);
        Route::post('/budget-periods', [BudgetPeriodController::class, 'store']);
        Route::get('/budget-periods/{id}', [BudgetPeriodController::class, 'show'])->whereNumber('id');
        Route::put('/budget-periods/{id}', [BudgetPeriodController::class, 'update'])->whereNumber('id');
        Route::delete('/budget-periods/{id}', [BudgetPeriodController::class, 'destroy'])->whereNumber('id');
        Route::post('/budget-periods/{id}/approve', [BudgetPeriodController::class, 'approve'])->whereNumber('id');
        Route::post('/budget-periods/{id}/activate', [BudgetPeriodController::class, 'activate'])->whereNumber('id');
        Route::post('/budget-periods/{id}/complete', [BudgetPeriodController::class, 'complete'])->whereNumber('id');

        Route::get('/budget-periods/{id}/budgets', [BudgetController::class, 'index'])->whereNumber('id');
        Route::post('/budget-periods/{id}/budgets', [BudgetController::class, 'store'])->whereNumber('id');
        Route::put('/budget-periods/{id}/budgets/{budgetId}', [BudgetController::class, 'update'])
            ->whereNumber('id')
            ->whereNumber('budgetId');
        Route::delete('/budget-periods/{id}/budgets/{budgetId}', [BudgetController::class, 'destroy'])
            ->whereNumber('id')
            ->whereNumber('budgetId');

        Route::post('/budget-periods/{id}/recommendations', [BudgetRecommendationController::class, 'store'])->whereNumber('id');
        Route::get('/budget-periods/{id}/summary', [BudgetSummaryController::class, 'show'])->whereNumber('id');
        Route::get('/budget-periods/{id}/revisions', [BudgetRevisionController::class, 'index'])->whereNumber('id');
    });
});
