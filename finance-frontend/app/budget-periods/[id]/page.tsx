import type { Metadata } from "next";
import { Suspense } from "react";
import { BudgetPeriodDetailView } from "@/components/budget-periods/budget-period-detail-view";
import { DashboardSkeleton } from "@/components/layout/dashboard-skeleton";
import { ProtectedContent } from "@/components/layout/protected-content";

export const metadata: Metadata = {
  title: "Detail Periode Anggaran",
};

interface BudgetPeriodDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function BudgetPeriodDetailPage({ params }: BudgetPeriodDetailPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <BudgetPeriodDetailContent params={params} />
    </Suspense>
  );
}

async function BudgetPeriodDetailContent({ params }: BudgetPeriodDetailPageProps) {
  const { id } = await params;

  return (
    <ProtectedContent>
      <BudgetPeriodDetailView periodId={id} />
    </ProtectedContent>
  );
}
