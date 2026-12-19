import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardSkeleton } from "@/components/layout/dashboard-skeleton";
import { DashboardUnavailable } from "@/components/layout/dashboard-unavailable";
import { ProfileView } from "@/components/profile/profile-view";
import { getCurrentUser } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Profil",
};

export default function ProfilePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const session = await getCurrentUser();

  if (session.reason === "unauthenticated") {
    redirect("/login");
  }

  if (!session.user) {
    return <DashboardUnavailable />;
  }

  return (
    <AppShell user={session.user}>
      <ProfileView user={session.user} />
    </AppShell>
  );
}
