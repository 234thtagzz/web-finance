import { BrandMark } from "@/components/layout/brand-mark";
import { LogoutButton } from "@/components/layout/logout-button";
import type { User } from "@/types/auth";

const roadmap = [
  {
    phase: "Fase 2",
    title: "Pencatatan transaksi",
    description: "Mencatat pemasukan dan pengeluaran harian dengan rapi.",
  },
  {
    phase: "Fase 2",
    title: "Kategori transaksi",
    description: "Mengelompokkan transaksi agar laporan lebih mudah dibaca.",
  },
  {
    phase: "Fase 3",
    title: "Ringkasan dan grafik",
    description: "Melihat arus kas bulanan dalam bentuk ringkasan visual.",
  },
  {
    phase: "Fase 3",
    title: "Anggaran dan ekspor laporan",
    description: "Menyusun anggaran serta mengunduh laporan keuangan.",
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "U";
  }

  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "U";
}

function formatJoinDate(value: string | null): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getFirstName(name: string): string {
  const first = name.trim().split(/\s+/)[0];
  return first && first.length > 0 ? first : name;
}

export function DashboardShell({ user }: { user: User }) {
  const initials = getInitials(user.name);
  const firstName = getFirstName(user.name);
  const joinedAt = formatJoinDate(user.created_at);

  return (
    <div className="flex min-h-[100svh] flex-col bg-background">
      <header className="sticky top-0 z-20 border-b-[3px] border-ink bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandMark href="/dashboard" />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="neo-border-2 flex size-10 items-center justify-center rounded-[6px] bg-primary font-display text-base font-black"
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
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-8">
          <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div className="neo-border neo-shadow-lg relative overflow-hidden rounded-[8px] bg-primary p-6 sm:p-8 lg:p-10">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 -right-10 hidden size-32 rotate-12 rounded-[8px] border-[3px] border-ink bg-accent-blue sm:block"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 right-24 hidden size-20 rotate-45 border-[3px] border-ink bg-accent-pink sm:block"
              />
              <div className="relative z-10 flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="neo-chip bg-surface">Fase 1 — Fondasi</span>
                  <span className="neo-chip bg-accent-green">Sesi aktif</span>
                </div>
                <h1 className="font-display text-3xl font-bold leading-[1.02] tracking-tight sm:text-5xl">
                  Selamat datang,
                  <br />
                  {firstName}.
                </h1>
                <p className="max-w-[52ch] text-base font-medium leading-relaxed text-ink/85">
                  Akunmu sudah aktif dan sesi ini terlindungi. Halaman ini adalah titik awal
                  sebelum fitur pencatatan keuangan hadir.
                </p>
              </div>
            </div>

            <aside
              aria-labelledby="profile-heading"
              className="neo-card flex flex-col justify-between gap-6 p-6 sm:p-8"
            >
              <div className="flex flex-col gap-2">
                <span className="neo-chip w-fit bg-accent-blue">Akun</span>
                <h2
                  id="profile-heading"
                  className="font-display text-2xl font-bold tracking-tight"
                >
                  Profil pengguna
                </h2>
              </div>

              <dl className="flex flex-col divide-y-[2px] divide-ink border-y-[2px] border-ink text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-muted">Nama</dt>
                  <dd className="text-right font-bold">{user.name}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-muted">Email</dt>
                  <dd className="break-all text-right font-bold">{user.email}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-muted">ID pengguna</dt>
                  <dd className="text-right font-bold">#{user.id}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-semibold text-muted">Terdaftar</dt>
                  <dd className="text-right font-bold">{joinedAt}</dd>
                </div>
              </dl>

              <p className="text-sm leading-relaxed text-muted">
                Data profil diambil dari API Laravel menggunakan sesi yang tersimpan di cookie
                HttpOnly.
              </p>
            </aside>
          </section>

          <section aria-labelledby="roadmap-heading" className="neo-card overflow-hidden">
            <div className="flex flex-col gap-3 border-b-[3px] border-ink bg-background p-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:p-8">
              <div>
                <span className="neo-chip bg-accent-pink">Berikutnya</span>
                <h2
                  id="roadmap-heading"
                  className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Fitur keuangan yang sedang disiapkan
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-muted">
                Belum ada data keuangan yang ditampilkan di fase ini. Fitur di bawah akan
                dibangun di atas fondasi autentikasi yang sudah berjalan.
              </p>
            </div>

            <ul className="divide-y-[3px] divide-ink">
              {roadmap.map((item, index) => (
                <li
                  key={item.title}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8"
                >
                  <div className="flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="font-display text-2xl font-black text-muted/60"
                    >
                      {String(index + 2).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold">{item.title}</h3>
                      <p className="text-sm leading-relaxed text-muted">{item.description}</p>
                    </div>
                  </div>
                  <span className="neo-chip w-fit shrink-0 bg-surface">{item.phase}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <footer className="border-t-[3px] border-ink bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-5 text-xs font-semibold text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>UANGKU — Personal Finance Management</p>
          <p>Fase 1: Fondasi Autentikasi</p>
        </div>
      </footer>
    </div>
  );
}
