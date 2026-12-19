import type {
  CategoryListResponse,
  CategoryPayload,
  CategoryQuery,
  CategoryResponse,
} from "@/types/finance";
import { apiClient } from "./client";

export async function fetchCategories(
  query: CategoryQuery = {},
  signal?: AbortSignal,
): Promise<CategoryListResponse> {
  const response = await apiClient.get<CategoryListResponse>("/categories", {
    params: query,
    signal,
  });

  return response.data;
}

export async function createCategory(payload: CategoryPayload): Promise<CategoryResponse> {
  const response = await apiClient.post<CategoryResponse>("/categories", payload);
  return response.data;
}

export async function updateCategory(
  id: number,
  payload: CategoryPayload,
): Promise<CategoryResponse> {
  const response = await apiClient.put<CategoryResponse>(`/categories/${id}`, payload);
  return response.data;
}

export async function deleteCategory(id: number): Promise<void> {
  await apiClient.delete(`/categories/${id}`);
}
