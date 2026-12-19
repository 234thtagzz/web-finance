import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoriesView } from "@/components/categories/categories-view";
import { DashboardSkeleton } from "@/components/layout/dashboard-skeleton";
import { ProtectedContent } from "@/components/layout/protected-content";

export const metadata: Metadata = {
  title: "Kategori",
};

export default function CategoriesPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProtectedContent>
        <CategoriesView />
      </ProtectedContent>
    </Suspense>
  );
}
