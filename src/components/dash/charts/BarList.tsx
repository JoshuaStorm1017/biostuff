"use client";
import type { NameCount } from "@/lib/analytics";
import { fmtNumber } from "@/lib/format";

/** A horizontal bar list (top referrers / devices / browsers / countries). */
export function BarList({
  title,
  data,
  emptyLabel = "No data yet",
}: {
  title: string;
  data: NameCount[];
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="card p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-soft mb-3">{title}</h3>
      {data.length === 0 ? (
        <p className="text-sm text-muted py-2">{emptyLabel}</p>
      ) : (
        <div className="space-y-2">
          {data.map((d) => (
            <div key={d.name} className="relative">
              <div
                className="absolute inset-y-0 left-0 rounded-md"
                style={{ width: `${(d.count / max) * 100}%`, background: "var(--accent-soft)" }}
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between px-2 py-1 text-sm">
                <span className="text-ink-soft truncate pr-2">{d.name}</span>
                <span className="font-mono text-xs text-ink font-medium shrink-0">{fmtNumber(d.count)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
