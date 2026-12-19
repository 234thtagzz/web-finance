"use client";

import {
  ArrowLeftRight,
  LayoutDashboard,
  PiggyBank,
  Tags,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const items: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
  { href: "/categories", label: "Kategori", icon: Tags },
  { href: "/budget-periods", label: "Anggaran", icon: PiggyBank },
  { href: "/profile", label: "Profil", icon: UserRound },
];

export function AppNav({ variant = "vertical" }: { variant?: "vertical" | "horizontal" }) {
  const pathname = usePathname();

  if (variant === "horizontal") {
    return (
      <nav aria-label="Navigasi utama" className="overflow-x-auto">
        <ul className="flex min-w-max items-stretch">
          {items.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <li key={href} className="border-r-[2px] border-ink last:border-r-0">
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-2 px-4 py-3 font-display text-sm font-bold transition-colors ${
                    isActive ? "bg-primary" : "bg-surface hover:bg-background"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Navigasi utama">
      <p className="mb-2 px-1 font-display text-xs font-bold uppercase tracking-[0.16em] text-muted">
        Menu
      </p>
      <ul className="flex flex-col gap-2">
        {items.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`neo-border-2 flex items-center gap-3 rounded-[6px] px-3 py-2.5 font-display text-sm font-bold transition-colors ${
                  isActive ? "bg-primary shadow-[3px_3px_0_0_#171717]" : "bg-surface hover:bg-background"
                }`}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.5} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
