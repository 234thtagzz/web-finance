"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";

export function LogoutButton() {
  const { logout } = useAuth();
  const [isPending, setIsPending] = useState(false);

  async function handleLogout() {
    if (isPending) {
      return;
    }

    setIsPending(true);

    try {
      await logout();
    } finally {
      window.location.replace("/login");
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      aria-busy={isPending}
      className="neo-btn neo-btn-surface px-4 text-sm"
    >
      {isPending ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <LogOut aria-hidden="true" className="size-4" />
      )}
      <span>{isPending ? "Keluar..." : "Keluar"}</span>
    </button>
  );
}
