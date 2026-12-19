export interface ChartTooltipMarker {
  color: string;
  dashed?: boolean;
}

export interface ChartTooltipRow {
  label: string;
  value: string;
  marker?: ChartTooltipMarker;
}

interface ChartTooltipCardProps {
  title: string;
  rows: ChartTooltipRow[];
  note?: string;
}

export function ChartTooltipCard({ title, rows, note }: ChartTooltipCardProps) {
  return (
    <div className="pointer-events-none flex min-w-[190px] max-w-[260px] flex-col gap-1.5 rounded-[6px] border-[3px] border-ink bg-surface px-3 py-2 shadow-[3px_3px_0_0_#171717]">
      <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
        {title}
      </p>
      <ul className="flex flex-col gap-1">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex items-center justify-between gap-3 text-xs font-semibold"
          >
            <span className="flex items-center gap-1.5">
              {row.marker ? (
                row.marker.dashed ? (
                  <span
                    aria-hidden="true"
                    className="inline-block w-3.5 border-t-[3px] border-dashed"
                    style={{ borderColor: row.marker.color }}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-block size-2.5 border-2 border-ink"
                    style={{ backgroundColor: row.marker.color }}
                  />
                )
              ) : null}
              {row.label}
            </span>
            <span className="font-display font-bold tabular-nums">{row.value}</span>
          </li>
        ))}
      </ul>
      {note ? <p className="text-[11px] leading-snug text-muted">{note}</p> : null}
    </div>
  );
}
