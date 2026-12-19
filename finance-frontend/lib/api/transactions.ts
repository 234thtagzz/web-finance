import type {
  TransactionListResponse,
  TransactionPayload,
  TransactionResponse,
} from "@/types/finance";
import { apiClient } from "./client";

export async function fetchTransactions(
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<TransactionListResponse> {
  const response = await apiClient.get<TransactionListResponse>("/transactions", {
    params,
    signal,
  });

  return response.data;
}

export async function createTransaction(
  payload: TransactionPayload,
): Promise<TransactionResponse> {
  const response = await apiClient.post<TransactionResponse>("/transactions", payload);
  return response.data;
}

export async function updateTransaction(
  id: number,
  payload: TransactionPayload,
): Promise<TransactionResponse> {
  const response = await apiClient.put<TransactionResponse>(`/transactions/${id}`, payload);
  return response.data;
}

export async function deleteTransaction(id: number): Promise<void> {
  await apiClient.delete(`/transactions/${id}`);
}
