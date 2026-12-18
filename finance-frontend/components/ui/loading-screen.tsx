import { Wallet } from "lucide-react";

export function LoadingScreen({ label }: { label: string }) {
  return (
    <main className="neo-grid-bg flex min-h-[100svh] flex-col items-center justify-center gap-6 px-4">
      <div
        aria-hidden="true"
        className="neo-border neo-shadow-lg flex size-16 items-center justify-center rounded-[8px] bg-primary"
      >
        <Wallet className="size-8" strokeWidth={2.5} />
      </div>
      <div aria-hidden="true" className="flex gap-2">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="neo-loader-dot size-3.5 border-[2.5px] border-ink bg-primary"
          />
        ))}
      </div>
      <p
        role="status"
        aria-live="polite"
        className="font-display text-sm font-bold uppercase tracking-[0.18em]"
      >
        {label}
      </p>
    </main>
  );
}
