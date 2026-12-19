import {
  ArrowLeftRight,
  CalendarDays,
  Hash,
  Mail,
  ShieldCheck,
  Tags,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { formatJoinDate, getInitials } from "@/lib/utils/user";
import type { User } from "@/types/auth";

export function ProfileView({ user }: { user: User }) {
  const initials = getInitials(user.name);
  const joinedAt = formatJoinDate(user.created_at);

  const details = [
    { label: "Nama lengkap", value: user.name, icon: UserRound },
    { label: "Email", value: user.email, icon: Mail },
    { label: "ID pengguna", value: `#${user.id}`, icon: Hash },
    { label: "Terdaftar sejak", value: joinedAt, icon: CalendarDays },
  ];

  return (
    <div className="flex flex-col gap-7">
      <section className="neo-card relative overflow-hidden bg-primary p-6 sm:p-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-10 hidden size-32 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-blue lg:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-32 hidden size-20 rotate-45 border-[3px] border-ink bg-accent-pink lg:block"
        />
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:gap-7">
          <span
            aria-hidden="true"
            className="neo-border flex size-20 shrink-0 items-center justify-center rounded-[8px] bg-surface font-display text-3xl font-black shadow-[5px_5px_0_0_#171717] sm:size-24 sm:text-4xl"
          >
            {initials}
          </span>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="neo-chip bg-surface">Akun</span>
              <span className="neo-chip bg-accent-green">Sesi aktif</span>
            </div>
            <h1 className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl">
              Profil &amp; sesi
            </h1>
            <p className="max-w-[60ch] text-sm font-medium leading-relaxed text-ink/85 sm:text-base">
              Informasi akun yang sedang digunakan untuk mengakses data keuangan pribadimu.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section
          aria-labelledby="profile-details-heading"
          className="neo-card overflow-hidden"
        >
          <div className="flex items-center gap-3 border-b-[3px] border-ink bg-background px-5 py-4">
            <span className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-accent-blue">
              <UserRound aria-hidden="true" className="size-5" strokeWidth={2.5} />
            </span>
            <h2
              id="profile-details-heading"
              className="font-display text-xl font-bold tracking-tight"
            >
              Data akun
            </h2>
          </div>
          <dl className="grid sm:grid-cols-2">
            {details.map((detail, index) => {
              const Icon = detail.icon;

              return (
                <div
                  key={detail.label}
                  className={`flex flex-col gap-1.5 border-ink p-5 ${
                    index % 2 === 1 ? "sm:border-l-[3px]" : ""
                  } ${index >= 2 ? "border-t-[3px]" : "border-t-[3px] sm:border-t-0"} ${
                    index === 2 ? "sm:border-t-[3px]" : ""
                  }`}
                >
                  <dt className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.12em] text-muted">
                    <Icon aria-hidden="true" className="size-4" strokeWidth={2.5} />
                    {detail.label}
                  </dt>
                  <dd className="break-words font-display text-lg font-bold leading-snug">
                    {detail.value}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <div className="flex flex-col gap-6">
          <section className="neo-card flex flex-col gap-4 bg-accent-green p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-surface">
                <ShieldCheck aria-hidden="true" className="size-5" strokeWidth={2.5} />
              </span>
              <h2 className="font-display text-xl font-bold tracking-tight">
                Keamanan sesi
              </h2>
            </div>
            <p className="text-sm font-medium leading-relaxed text-ink/85">
              Token akses disimpan di cookie HttpOnly dan tidak pernah dibaca oleh JavaScript
              halaman. Setiap permintaan ke layanan keuangan diteruskan oleh BFF Next.js
              dengan pemeriksaan origin untuk permintaan yang mengubah data.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <LogoutButton />
              <Link href="/dashboard" className="neo-link text-sm">
                Kembali ke dashboard
              </Link>
            </div>
          </section>

          <section className="neo-card flex flex-col gap-3 p-5 sm:p-6">
            <span className="neo-chip w-fit bg-accent-pink">Pintasan</span>
            <h2 className="font-display text-lg font-bold tracking-tight">
              Kelola data keuangan
            </h2>
            <div className="flex flex-col gap-2">
              <Link
                href="/transactions"
                className="neo-border-2 flex items-center justify-between gap-3 rounded-[6px] bg-background px-4 py-3 font-display text-sm font-bold transition-colors hover:bg-primary"
              >
                <span className="flex items-center gap-2.5">
                  <ArrowLeftRight aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  Buka transaksi
                </span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/categories"
                className="neo-border-2 flex items-center justify-between gap-3 rounded-[6px] bg-background px-4 py-3 font-display text-sm font-bold transition-colors hover:bg-primary"
              >
                <span className="flex items-center gap-2.5">
                  <Tags aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  Buka kategori
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
