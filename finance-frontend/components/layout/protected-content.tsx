import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardUnavailable } from "@/components/layout/dashboard-unavailable";
import { getCurrentUser } from "@/lib/auth/server";

export async function ProtectedContent({ children }: { children: ReactNode }) {
  const session = await getCurrentUser();

  if (session.reason === "unauthenticated") {
    redirect("/login");
  }

  if (!session.user) {
    return <DashboardUnavailable />;
  }

  return <AppShell user={session.user}>{children}</AppShell>;
}
