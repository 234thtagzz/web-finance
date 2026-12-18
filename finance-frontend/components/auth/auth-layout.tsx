import { Clock, LayoutGrid, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/brand-mark";

interface AuthLayoutProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
}

const highlights = [
  { icon: ShieldCheck, text: "Kata sandi di-hash, tidak pernah disimpan sebagai teks biasa" },
  { icon: Clock, text: "Token sesi berlaku terbatas dan kedaluwarsa otomatis" },
  { icon: LayoutGrid, text: "Fondasi siap untuk fitur keuangan berikutnya" },
];

export function AuthLayout({ eyebrow, title, description, children }: AuthLayoutProps) {
  return (
    <div className="neo-grid-bg flex min-h-[100svh] flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <section
            aria-labelledby="auth-hero-title"
            className="neo-border neo-shadow-lg relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[8px] bg-primary p-6 sm:min-h-[420px] sm:p-8 lg:p-10"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 top-20 hidden size-28 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-blue sm:block"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 right-12 hidden size-20 rotate-45 border-[3px] border-ink bg-accent-pink sm:block"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-4 size-24 rounded-full border-[3px] border-ink bg-accent-green"
            />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <BrandMark href="/" tone="surface" />
              <span className="neo-chip hidden sm:inline-flex">{eyebrow}</span>
            </div>

            <div className="relative z-10 mt-8 max-w-xl">
              <h1
                id="auth-hero-title"
                className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl"
              >
                {title}
              </h1>
              <p className="mt-5 max-w-md text-base font-medium leading-relaxed text-ink/85 sm:text-lg">
                {description}
              </p>
            </div>

            <ul className="relative z-10 mt-8 hidden flex-col gap-2.5 sm:flex">
              {highlights.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-sm font-semibold">
                  <span className="neo-border-2 flex size-7 shrink-0 items-center justify-center rounded-[4px] bg-surface">
                    <Icon aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-label="Formulir autentikasi"
            className="neo-card flex flex-col justify-center p-6 sm:p-8 lg:p-10"
          >
            {children}
          </section>
        </div>

        <p className="mt-6 text-center font-display text-xs font-bold uppercase tracking-[0.16em] text-muted">
          Personal Finance Management — Fase 1: Fondasi Autentikasi
        </p>
      </div>
    </div>
  );
}
