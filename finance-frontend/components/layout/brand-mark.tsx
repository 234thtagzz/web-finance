import { Wallet } from "lucide-react";
import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  tone?: "primary" | "surface";
}

export function BrandMark({ href = "/", tone = "primary" }: BrandMarkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-3 rounded-[6px]"
      aria-label="Uangku — beranda"
    >
      <span
        className={`neo-border-2 neo-shadow-sm flex size-11 items-center justify-center rounded-[6px] ${
          tone === "primary" ? "bg-primary" : "bg-surface"
        }`}
      >
        <Wallet aria-hidden="true" className="size-6" strokeWidth={2.5} />
      </span>
      <span className="font-display text-lg font-black tracking-tight">UANGKU</span>
    </Link>
  );
}
