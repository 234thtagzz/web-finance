import type { ReactNode } from "react";
import { AppNav } from "@/components/layout/app-nav";
import { BrandMark } from "@/components/layout/brand-mark";
import { LogoutButton } from "@/components/layout/logout-button";
import { getInitials } from "@/lib/utils/user";
import type { User } from "@/types/auth";

interface AppShellProps {
  user: User;
  children: ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const initials = getInitials(user.name);

  return (
    <div className="flex min-h-[100svh] flex-col bg-background">
      <header className="sticky top-0 z-20 border-b-[3px] border-ink bg-surface">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandMark href="/dashboard" />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="neo-border-2 flex size-10 shrink-0 items-center justify-center rounded-[6px] bg-primary font-display text-base font-black"
              >
                {initials}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="font-display text-sm font-bold">{user.name}</p>
                <p className="text-xs text-muted">{user.email}</p>
              </div>
            </div>
            <LogoutButton />
          </div>
        </div>
        <div className="border-t-[2px] border-ink lg:hidden">
          <AppNav variant="horizontal" />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 items-start gap-8 px-4 py-6 sm:px-6 sm:py-8">
        <aside className="sticky top-28 hidden w-56 shrink-0 lg:block">
          <AppNav />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <footer className="border-t-[3px] border-ink bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-5 text-xs font-semibold text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>UANGKU — Personal Finance Management</p>
          <p>Fase 3: Perencanaan & Pemantauan Anggaran</p>
        </div>
      </footer>
    </div>
  );
}
