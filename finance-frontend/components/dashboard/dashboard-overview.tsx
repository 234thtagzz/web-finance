import { ArrowLeftRight, ArrowRight, Tags } from "lucide-react";
import Link from "next/link";
import { ProfileCard } from "@/components/profile/profile-card";
import { getFirstName } from "@/lib/utils/user";
import type { User } from "@/types/auth";

const quickLinks = [
  {
    href: "/transactions",
    title: "Catat transaksi",
    description: "Tambah, cari, filter, dan rapikan pemasukan serta pengeluaranmu.",
    icon: ArrowLeftRight,
    accent: "bg-accent-blue",
  },
  {
    href: "/categories",
    title: "Atur kategori",
    description: "Kelompokkan transaksi dengan kategori pemasukan dan pengeluaran milikmu.",
    icon: Tags,
    accent: "bg-accent-green",
  },
];

export function DashboardOverview({ user }: { user: User }) {
  const firstName = getFirstName(user.name);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="neo-border neo-shadow-lg relative overflow-hidden rounded-[8px] bg-primary p-6 sm:p-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -right-8 hidden size-28 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-blue sm:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-24 top-6 hidden size-14 rotate-45 border-[3px] border-ink bg-accent-pink sm:block"
          />
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="neo-chip bg-surface">Fase 2 — Inti keuangan</span>
              <span className="neo-chip bg-accent-green">Sesi aktif</span>
            </div>
            <h1 className="font-display text-3xl font-bold leading-[1.02] tracking-tight sm:text-5xl">
              Selamat datang,
              <br />
              {firstName}.
            </h1>
            <p className="max-w-[52ch] text-base font-medium leading-relaxed text-ink/85">
              Catat pemasukan dan pengeluaranmu, lalu kelompokkan dalam kategori pribadi.
              Semua data keuanganmu terpisah dan hanya dapat diakses dari akun ini.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/transactions" className="neo-btn neo-btn-surface">
                <ArrowLeftRight aria-hidden="true" className="size-5" />
                <span>Lihat transaksi</span>
              </Link>
              <Link href="/categories" className="neo-btn bg-accent-green">
                <Tags aria-hidden="true" className="size-5" />
                <span>Kelola kategori</span>
              </Link>
            </div>
          </div>
        </div>

        <ProfileCard user={user} />
      </section>

      <section aria-labelledby="quick-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="neo-chip w-fit bg-accent-pink">Pintasan</span>
          <h2 id="quick-heading" className="font-display text-2xl font-bold tracking-tight">
            Mulai dari sini
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {quickLinks.map(({ href, title, description, icon: Icon, accent }) => (
            <Link
              key={href}
              href={href}
              className="neo-card group flex flex-col gap-4 p-5 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className={`neo-border-2 flex size-11 items-center justify-center rounded-[6px] ${accent}`}
                >
                  <Icon aria-hidden="true" className="size-5" strokeWidth={2.5} />
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 transition-transform group-hover:translate-x-1"
                  strokeWidth={2.5}
                />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="text-sm leading-relaxed text-muted">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="neo-card flex flex-col gap-2 border-dashed bg-surface/70 p-5 sm:p-6">
        <span className="neo-chip w-fit bg-surface">Fase 3</span>
        <h2 className="font-display text-lg font-bold">Ringkasan dan grafik keuangan</h2>
        <p className="max-w-[65ch] text-sm leading-relaxed text-muted">
          Ringkasan saldo, grafik bulanan, dan anggaran direncanakan untuk Fase 3.
          Transaksi dan kategori yang kamu catat sekarang akan menjadi dasar fitur
          tersebut.
        </p>
      </section>
    </div>
  );
}
