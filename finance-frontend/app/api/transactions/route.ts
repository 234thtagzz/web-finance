import type { NextRequest } from "next/server";
import { proxyFinanceRequest } from "@/lib/api/finance-proxy";

export async function GET(request: NextRequest) {
  return proxyFinanceRequest(request, "/transactions", "GET");
}

export async function POST(request: NextRequest) {
  return proxyFinanceRequest(request, "/transactions", "POST");
}
