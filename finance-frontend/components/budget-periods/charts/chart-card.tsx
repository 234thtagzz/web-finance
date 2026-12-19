import type { ReactNode } from "react";

interface ChartCardProps {
  titleId: string;
  eyebrow: string;
  title: string;
  description: string;
  badge?: ReactNode;
  children: ReactNode;
}

export function ChartCard({
  titleId,
  eyebrow,
  title,
  description,
  badge,
  children,
}: ChartCardProps) {
  return (
    <section
      aria-labelledby={titleId}
      className="neo-card flex min-w-0 flex-col gap-4 p-5 shadow-[5px_5px_0_0_#171717] sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-muted">
            {eyebrow}
          </span>
          <h3 id={titleId} className="font-display text-xl font-bold tracking-tight">
            {title}
          </h3>
          <p className="max-w-[60ch] text-xs font-medium leading-relaxed text-muted">
            {description}
          </p>
        </div>
        {badge ? <div className="shrink-0">{badge}</div> : null}
      </header>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
}
