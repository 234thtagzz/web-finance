import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardSkeleton } from "@/components/layout/dashboard-skeleton";
import { DashboardUnavailable } from "@/components/layout/dashboard-unavailable";
import { getCurrentUser } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await getCurrentUser();

  if (session.reason === "unauthenticated") {
    redirect("/login");
  }

  if (!session.user) {
    return <DashboardUnavailable />;
  }

  return (
    <AppShell user={session.user}>
      <DashboardOverview user={session.user} />
    </AppShell>
  );
}
