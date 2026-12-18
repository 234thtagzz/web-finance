"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { LoadingScreen } from "@/components/ui/loading-screen";

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/dashboard");
    }
  }, [router, status]);

  if (status === "authenticated") {
    return <LoadingScreen label="Mengalihkan ke dashboard..." />;
  }

  return <>{children}</>;
}
