export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-[100svh] flex-col bg-background"
    >
      <span className="sr-only">Memuat dashboard...</span>
      <header className="border-b-[3px] border-ink bg-surface">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="h-11 w-36 animate-pulse border-[3px] border-ink bg-background" />
          <div className="h-11 w-28 animate-pulse border-[3px] border-ink bg-background" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <div className="min-h-[300px] animate-pulse rounded-[8px] border-[3px] border-ink bg-primary/60" />
          <div className="min-h-[300px] animate-pulse rounded-[8px] border-[3px] border-ink bg-surface" />
        </div>
        <div className="min-h-[260px] animate-pulse rounded-[8px] border-[3px] border-ink bg-surface" />
      </main>
    </div>
  );
}
