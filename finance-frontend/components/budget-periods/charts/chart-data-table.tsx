import { ChevronDown } from "lucide-react";
import type { ChartTableColumn, ChartTableRow } from "@/lib/finance/budget-charts";

interface ChartDataTableProps {
  caption: string;
  columns: ChartTableColumn[];
  rows: ChartTableRow[];
  scrollable?: boolean;
}

export function ChartDataTable({
  caption,
  columns,
  rows,
  scrollable = false,
}: ChartDataTableProps) {
  return (
    <details className="group rounded-[6px] border-[2px] border-ink bg-background">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-display text-xs font-bold uppercase tracking-[0.1em] text-ink [&::-webkit-details-marker]:hidden">
        <span>Lihat tabel data</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform group-open:rotate-180"
          strokeWidth={2.5}
        />
      </summary>
      <div
        className={`overflow-x-auto border-t-[2px] border-ink ${
          scrollable ? "max-h-72 overflow-y-auto" : ""
        }`}
      >
        <table className="w-full min-w-[280px] border-collapse text-left text-xs">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="bg-primary">
              {columns.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={`border-b-[2px] border-ink px-3 py-2 font-display text-[11px] font-bold uppercase tracking-[0.08em] ${
                    column.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.key}
                className="border-b border-ink/20 last:border-b-0"
              >
                {row.cells.map((cell, index) => (
                  <td
                    key={columns[index]?.label ?? index}
                    className={`px-3 py-2 font-semibold ${
                      columns[index]?.align === "right" ? "text-right tabular-nums" : ""
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
