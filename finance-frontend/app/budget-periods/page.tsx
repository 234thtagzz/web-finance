import type { Metadata } from "next";
import { Suspense } from "react";
import { BudgetPeriodsView } from "@/components/budget-periods/budget-periods-view";
import { DashboardSkeleton } from "@/components/layout/dashboard-skeleton";
import { ProtectedContent } from "@/components/layout/protected-content";

export const metadata: Metadata = {
  title: "Periode Anggaran",
};

export default function BudgetPeriodsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProtectedContent>
        <BudgetPeriodsView />
      </ProtectedContent>
    </Suspense>
  );
}
