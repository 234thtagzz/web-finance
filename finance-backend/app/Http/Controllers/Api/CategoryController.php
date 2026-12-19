<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\ListCategoriesRequest;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(ListCategoriesRequest $request): JsonResponse
    {
        $filters = $request->validated();

        $query = $request->user()->categories()
            ->orderBy('type')
            ->orderBy('name')
            ->orderBy('id');

        if (! empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        $categories = $query
            ->paginate((int) ($filters['per_page'] ?? 50))
            ->withQueryString();

        return CategoryResource::collection($categories)
            ->additional(['message' => 'Daftar kategori berhasil diambil.'])
            ->response();
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = $request->user()->categories()->create($request->validated());

        return response()->json([
            'message' => 'Kategori berhasil dibuat.',
            'data' => (new CategoryResource($category))->resolve($request),
        ], 201)->header('Location', url('/api/categories/'.$category->id));
    }

    public function show(Request $request, int $id): CategoryResource
    {
        $category = $request->user()->categories()->findOrFail($id);

        return new CategoryResource($category);
    }

    public function update(UpdateCategoryRequest $request, int $id): JsonResponse
    {
        $category = $request->user()->categories()->findOrFail($id);
        $category->update($request->validated());

        return response()->json([
            'message' => 'Kategori berhasil diperbarui.',
            'data' => (new CategoryResource($category))->resolve($request),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse|\Illuminate\Http\Response
    {
        $category = $request->user()->categories()->findOrFail($id);

        if ($category->transactions()->exists()) {
            return response()->json([
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki transaksi.',
                'code' => 'CATEGORY_IN_USE',
                'errors' => [
                    'category' => ['Kategori masih digunakan oleh transaksi.'],
                ],
            ], 422);
        }

        if ($category->budgets()->exists()) {
            return response()->json([
                'message' => 'Kategori tidak dapat dihapus karena masih digunakan pada anggaran.',
                'code' => 'CATEGORY_IN_USE',
                'errors' => [
                    'category' => ['Kategori masih digunakan oleh alokasi anggaran.'],
                ],
            ], 422);
        }

        $category->delete();

        return response()->noContent();
    }
}
