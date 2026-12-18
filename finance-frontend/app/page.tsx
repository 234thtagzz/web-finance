"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { LoadingScreen } from "@/components/ui/loading-screen";

export default function HomePage() {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    router.replace(status === "authenticated" ? "/dashboard" : "/login");
  }, [router, status]);

  return (
    <LoadingScreen
      label={status === "authenticated" ? "Mengalihkan ke dashboard..." : "Menyiapkan halaman..."}
    />
  );
}
