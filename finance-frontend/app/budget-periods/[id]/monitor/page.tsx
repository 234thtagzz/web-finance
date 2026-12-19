import type { Metadata } from "next";
import { Suspense } from "react";
import { BudgetMonitorView } from "@/components/budget-periods/budget-monitor-view";
import { DashboardSkeleton } from "@/components/layout/dashboard-skeleton";
import { ProtectedContent } from "@/components/layout/protected-content";

export const metadata: Metadata = {
  title: "Pemantauan Anggaran",
};

interface BudgetMonitorPageProps {
  params: Promise<{ id: string }>;
}

export default function BudgetMonitorPage({ params }: BudgetMonitorPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <BudgetMonitorContent params={params} />
    </Suspense>
  );
}

async function BudgetMonitorContent({ params }: BudgetMonitorPageProps) {
  const { id } = await params;

  return (
    <ProtectedContent>
      <BudgetMonitorView periodId={id} />
    </ProtectedContent>
  );
}
