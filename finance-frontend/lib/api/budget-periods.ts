import type {
  BudgetListResponse,
  BudgetPeriodListResponse,
  BudgetPeriodPayload,
  BudgetPeriodResponse,
  BudgetPayload,
  BudgetResponse,
  BudgetRevisionListResponse,
  BudgetSummaryResponse,
  BudgetUpdatePayload,
  RecommendationPayload,
  RecommendationResponse,
} from "@/types/finance";
import { apiClient } from "./client";

type QueryParams = Record<string, string>;

export async function fetchBudgetPeriods(
  params: QueryParams = {},
  signal?: AbortSignal,
): Promise<BudgetPeriodListResponse> {
  const response = await apiClient.get<BudgetPeriodListResponse>("/budget-periods", {
    params,
    signal,
  });

  return response.data;
}

export async function fetchBudgetPeriod(
  id: number,
  signal?: AbortSignal,
): Promise<BudgetPeriodResponse> {
  const response = await apiClient.get<BudgetPeriodResponse>(`/budget-periods/${id}`, {
    signal,
  });

  return response.data;
}

export async function createBudgetPeriod(
  payload: BudgetPeriodPayload,
): Promise<BudgetPeriodResponse> {
  const response = await apiClient.post<BudgetPeriodResponse>("/budget-periods", payload);
  return response.data;
}

export async function updateBudgetPeriod(
  id: number,
  payload: BudgetPeriodPayload,
): Promise<BudgetPeriodResponse> {
  const response = await apiClient.put<BudgetPeriodResponse>(
    `/budget-periods/${id}`,
    payload,
  );
  return response.data;
}

export async function deleteBudgetPeriod(id: number): Promise<void> {
  await apiClient.delete(`/budget-periods/${id}`);
}

export async function approveBudgetPeriod(id: number): Promise<BudgetPeriodResponse> {
  const response = await apiClient.post<BudgetPeriodResponse>(
    `/budget-periods/${id}/approve`,
    {},
  );
  return response.data;
}

export async function activateBudgetPeriod(id: number): Promise<BudgetPeriodResponse> {
  const response = await apiClient.post<BudgetPeriodResponse>(
    `/budget-periods/${id}/activate`,
    {},
  );
  return response.data;
}

export async function completeBudgetPeriod(id: number): Promise<BudgetPeriodResponse> {
  const response = await apiClient.post<BudgetPeriodResponse>(
    `/budget-periods/${id}/complete`,
    {},
  );
  return response.data;
}

export async function fetchBudgetPeriodSummary(
  id: number,
  signal?: AbortSignal,
): Promise<BudgetSummaryResponse> {
  const response = await apiClient.get<BudgetSummaryResponse>(
    `/budget-periods/${id}/summary`,
    { signal },
  );
  return response.data;
}

export async function fetchBudgets(
  periodId: number,
  params: QueryParams = {},
  signal?: AbortSignal,
): Promise<BudgetListResponse> {
  const response = await apiClient.get<BudgetListResponse>(
    `/budget-periods/${periodId}/budgets`,
    { params, signal },
  );
  return response.data;
}

export async function createBudget(
  periodId: number,
  payload: BudgetPayload,
): Promise<BudgetResponse> {
  const response = await apiClient.post<BudgetResponse>(
    `/budget-periods/${periodId}/budgets`,
    payload,
  );
  return response.data;
}

export async function updateBudget(
  periodId: number,
  budgetId: number,
  payload: BudgetUpdatePayload,
): Promise<BudgetResponse> {
  const response = await apiClient.put<BudgetResponse>(
    `/budget-periods/${periodId}/budgets/${budgetId}`,
    payload,
  );
  return response.data;
}

export async function deleteBudget(periodId: number, budgetId: number): Promise<void> {
  await apiClient.delete(`/budget-periods/${periodId}/budgets/${budgetId}`);
}

export async function fetchBudgetRecommendations(
  periodId: number,
  payload: RecommendationPayload,
  signal?: AbortSignal,
): Promise<RecommendationResponse> {
  const response = await apiClient.post<RecommendationResponse>(
    `/budget-periods/${periodId}/recommendations`,
    payload,
    { signal },
  );
  return response.data;
}

export async function fetchBudgetRevisions(
  periodId: number,
  signal?: AbortSignal,
): Promise<BudgetRevisionListResponse> {
  const response = await apiClient.get<BudgetRevisionListResponse>(
    `/budget-periods/${periodId}/revisions`,
    { signal },
  );
  return response.data;
}
