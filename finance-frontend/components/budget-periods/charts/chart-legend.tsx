interface ChartLegendItem {
  label: string;
  color: string;
  value?: string;
  dashed?: boolean;
}

interface ChartLegendProps {
  ariaLabel: string;
  items: ChartLegendItem[];
}

export function ChartLegend({ ariaLabel, items }: ChartLegendProps) {
  return (
    <ul
      aria-label={ariaLabel}
      className="flex flex-wrap gap-x-4 gap-y-2"
    >
      {items.map((item) => (
        <li
          key={`${item.label}-${item.color}`}
          className="flex items-center gap-2 text-xs font-semibold text-ink"
        >
          {item.dashed ? (
            <span
              aria-hidden="true"
              className="inline-block w-5 border-t-[3px] border-dashed"
              style={{ borderColor: item.color }}
            />
          ) : (
            <span
              aria-hidden="true"
              className="neo-border-2 inline-block size-3.5 rotate-45 rounded-[2px]"
              style={{ backgroundColor: item.color }}
            />
          )}
          <span>{item.label}</span>
          {item.value ? (
            <span className="font-display font-black tabular-nums">{item.value}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
