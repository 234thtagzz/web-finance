import type { NextRequest } from "next/server";
import {
  isValidResourceId,
  notFoundResourceResponse,
  proxyFinanceRequest,
} from "@/lib/api/finance-proxy";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!isValidResourceId(id)) {
    return notFoundResourceResponse();
  }

  return proxyFinanceRequest(request, `/budget-periods/${id}/budgets`, "GET");
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!isValidResourceId(id)) {
    return notFoundResourceResponse();
  }

  return proxyFinanceRequest(request, `/budget-periods/${id}/budgets`, "POST");
}
