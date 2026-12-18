import { RefreshCw, ServerCrash } from "lucide-react";

export function DashboardUnavailable() {
  return (
    <main className="neo-grid-bg flex min-h-[100svh] items-center justify-center px-4 py-10">
      <section className="neo-card flex max-w-lg flex-col gap-5 p-6 sm:p-8">
        <span className="neo-border-2 neo-shadow-sm flex size-14 items-center justify-center rounded-[6px] bg-danger-soft text-danger">
          <ServerCrash aria-hidden="true" className="size-7" strokeWidth={2.5} />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Dashboard belum dapat dimuat
          </h1>
          <p className="text-base leading-relaxed text-muted">
            Layanan autentikasi sedang tidak dapat dihubungi. Sesi kamu belum tentu berakhir.
            Periksa apakah backend sudah berjalan, lalu coba lagi.
          </p>
        </div>
        <a href="/dashboard" className="neo-btn neo-btn-primary w-full sm:w-fit">
          <RefreshCw aria-hidden="true" className="size-5" />
          <span>Coba lagi</span>
        </a>
      </section>
    </main>
  );
}
