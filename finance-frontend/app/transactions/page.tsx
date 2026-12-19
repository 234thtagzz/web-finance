import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/layout/dashboard-skeleton";
import { ProtectedContent } from "@/components/layout/protected-content";
import { TransactionsView } from "@/components/transactions/transactions-view";

export const metadata: Metadata = {
  title: "Transaksi",
};

export default function TransactionsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProtectedContent>
        <TransactionsView />
      </ProtectedContent>
    </Suspense>
  );
}
