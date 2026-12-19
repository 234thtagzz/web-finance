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

  return proxyFinanceRequest(request, `/budget-periods/${id}`, "GET");
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!isValidResourceId(id)) {
    return notFoundResourceResponse();
  }

  return proxyFinanceRequest(request, `/budget-periods/${id}`, "PUT");
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!isValidResourceId(id)) {
    return notFoundResourceResponse();
  }

  return proxyFinanceRequest(request, `/budget-periods/${id}`, "DELETE");
}
