import type { LucideIcon } from "lucide-react";

interface ChartEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function ChartEmptyState({
  icon: Icon,
  title,
  description,
}: ChartEmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[6px] border-[3px] border-dashed border-ink bg-background px-5 py-8 text-center">
      <span className="neo-border-2 flex size-11 items-center justify-center rounded-[6px] bg-accent-blue">
        <Icon aria-hidden="true" className="size-5" strokeWidth={2.5} />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="font-display text-base font-bold">{title}</p>
        <p className="text-sm leading-relaxed text-muted">{description}</p>
      </div>
    </div>
  );
}
