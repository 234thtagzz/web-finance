import type { NextRequest } from "next/server";
import {
  isValidResourceId,
  notFoundResourceResponse,
  proxyFinanceRequest,
} from "@/lib/api/finance-proxy";

interface RouteContext {
  params: Promise<{ id: string; budgetId: string }>;
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { id, budgetId } = await context.params;

  if (!isValidResourceId(id) || !isValidResourceId(budgetId)) {
    return notFoundResourceResponse();
  }

  return proxyFinanceRequest(
    request,
    `/budget-periods/${id}/budgets/${budgetId}`,
    "PUT",
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id, budgetId } = await context.params;

  if (!isValidResourceId(id) || !isValidResourceId(budgetId)) {
    return notFoundResourceResponse();
  }

  return proxyFinanceRequest(
    request,
    `/budget-periods/${id}/budgets/${budgetId}`,
    "DELETE",
  );
}
