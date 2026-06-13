"use client";
import { useId } from "react";
import type { TimePoint } from "@/lib/analytics";
import { fmtNumber } from "@/lib/format";

/**
 * Dual-series area/line chart (views + clicks over time). Pure SVG, responsive
 * via viewBox, with a draw-in animation. No charting dependency.
 */
export function TimeChart({ data }: { data: TimePoint[] }) {
  const gid = useId().replace(/:/g, "");
  const W = 720;
  const H = 220;
  const padX = 8;
  const padTop = 14;
  const padBottom = 22;

  const n = data.length;
  const maxV = Math.max(1, ...data.map((d) => Math.max(d.views, d.clicks)));
  const stepX = n > 1 ? (W - padX * 2) / (n - 1) : 0;
  const x = (i: number) => padX + i * stepX;
  const y = (v: number) => padTop + (1 - v / maxV) * (H - padTop - padBottom);

  const line = (key: "views" | "clicks") =>
    data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(" ");
  const area = (key: "views" | "clicks") => {
    if (n === 0) return "";
    return `${line(key)} L ${x(n - 1).toFixed(1)} ${(H - padBottom).toFixed(1)} L ${x(0).toFixed(1)} ${(H - padBottom).toFixed(1)} Z`;
  };

  const totalViews = data.reduce((s, d) => s + d.views, 0);
  const totalClicks = data.reduce((s, d) => s + d.clicks, 0);

  // a few x labels (first, middle, last)
  const labelIdx = n > 2 ? [0, Math.floor(n / 2), n - 1] : data.map((_, i) => i);
  const fmtLabel = (iso: string) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-2 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-1.5 rounded-full" style={{ background: "var(--accent)" }} />
          <span className="text-ink-soft font-medium">{fmtNumber(totalViews)}</span>
          <span className="text-muted">views</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-1.5 rounded-full" style={{ background: "var(--live)" }} />
          <span className="text-ink-soft font-medium">{fmtNumber(totalClicks)}</span>
          <span className="text-muted">clicks</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: "auto" }} role="img" aria-label="Views and clicks over time">
        <defs>
          <linearGradient id={`v${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`c${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--live)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--live)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* baseline */}
        <line x1={padX} y1={H - padBottom} x2={W - padX} y2={H - padBottom} stroke="var(--line)" strokeWidth="1" />

        {n > 0 ? (
          <>
            <path d={area("views")} fill={`url(#v${gid})`} />
            <path d={line("views")} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="anim-draw" style={{ "--draw-len": "1600" } as React.CSSProperties} />
            <path d={area("clicks")} fill={`url(#c${gid})`} />
            <path d={line("clicks")} fill="none" stroke="var(--live)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="anim-draw" style={{ "--draw-len": "1600" } as React.CSSProperties} />
          </>
        ) : null}

        {labelIdx.map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="11" fill="var(--muted)" fontFamily="var(--font-mono)">
            {data[i] ? fmtLabel(data[i].date) : ""}
          </text>
        ))}
      </svg>
    </div>
  );
}
