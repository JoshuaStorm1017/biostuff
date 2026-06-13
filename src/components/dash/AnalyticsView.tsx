"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProfileAnalytics } from "@/lib/analytics";
import { fmtNumber, fmtPct, fmtRelative, hostOf } from "@/lib/format";
import { TimeChart } from "./charts/TimeChart";
import { BarList } from "./charts/BarList";

const RANGES = [7, 30, 90] as const;

export function AnalyticsView({
  profileId,
  handle,
  displayName,
  initial,
  initialRange,
}: {
  profileId: string;
  handle: string;
  displayName: string;
  initial: ProfileAnalytics;
  initialRange: number;
}) {
  const [range, setRange] = useState(initialRange);
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (range === initialRange && data === initial) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/profiles/${profileId}/analytics?range=${range}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d.analytics) setData(d.analytics);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, profileId]);

  const t = data.totals;

  return (
    <div className="anim-rise">
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <Link href="/dashboard" className="btn btn-ghost btn-sm">
          ← Pages
        </Link>
        <div className="min-w-0">
          <h1 className="font-display font-bold text-ink truncate leading-tight">{displayName || `@${handle}`}</h1>
          <span className="text-xs font-mono text-muted">analytics · /{handle}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link href={`/edit/${profileId}`} className="btn btn-ghost btn-sm">
            Edit
          </Link>
          <div className="flex gap-1 p-1 bg-surface-2 rounded-lg">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  range === r ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {r}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* privacy reassurance */}
      <p className="text-xs text-muted mb-5">
        Full per-link analytics — free, because there is only one plan. Privacy-first: no cookies, no raw IPs
        (unique visitors are a salted daily hash). {loading ? "Refreshing…" : ""}
      </p>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <Kpi label="Page views" value={t.views} sub={`${fmtNumber(t.uniqueViews)} unique`} />
        <Kpi label="Link clicks" value={t.clicks} sub={`${fmtNumber(t.uniqueClicks)} unique`} />
        <Kpi label="Click rate" value={fmtPct(t.ctr)} sub="clicks ÷ views" isText />
        <Kpi label="Email signups" value={t.signups} sub="all-time" />
      </div>

      {/* time chart */}
      <div className="card p-5 mb-5">
        <h2 className="font-display font-bold text-ink mb-1">Traffic</h2>
        <p className="text-xs text-muted mb-3">Views and clicks per day, last {data.range} days.</p>
        <TimeChart data={data.timeline} />
      </div>

      {/* per-link table — the thing Linktree paywalls */}
      <div className="card p-5 mb-5">
        <h2 className="font-display font-bold text-ink mb-1">Per-link performance</h2>
        <p className="text-xs text-muted mb-4">Which links actually convert — over the selected window.</p>
        {data.links.length === 0 ? (
          <p className="text-sm text-muted py-4">No links yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm min-w-[460px]">
              <thead>
                <tr className="text-left microtype border-b border-line">
                  <th className="px-2 py-2 font-medium">Link</th>
                  <th className="px-2 py-2 font-medium text-right">Clicks</th>
                  <th className="px-2 py-2 font-medium text-right">Unique</th>
                  <th className="px-2 py-2 font-medium text-right">CTR</th>
                  <th className="px-2 py-2 font-medium text-right hidden sm:table-cell">Last click</th>
                </tr>
              </thead>
              <tbody>
                {data.links.map((l) => (
                  <tr key={l.id} className="row-line hover:bg-surface-2/60">
                    <td className="px-2 py-2.5">
                      <div className="font-medium text-ink truncate max-w-[16rem]">{l.title}</div>
                      {l.url ? (
                        <div className="text-xs text-muted font-mono truncate max-w-[16rem]">{hostOf(l.url)}</div>
                      ) : (
                        <div className="text-xs text-muted">{l.kind}</div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono">{fmtNumber(l.clicks)}</td>
                    <td className="px-2 py-2.5 text-right font-mono text-ink-soft">{fmtNumber(l.uniqueClicks)}</td>
                    <td className="px-2 py-2.5 text-right font-mono text-ink-soft">{fmtPct(l.ctr)}</td>
                    <td className="px-2 py-2.5 text-right text-xs text-muted hidden sm:table-cell">{fmtRelative(l.lastClickAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* breakdowns */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <BarList title="Top referrers" data={data.referrers} />
        <BarList title="Devices" data={data.devices} />
        <BarList title="Browsers" data={data.browsers} />
        <BarList title="Countries" data={data.countries} emptyLabel="No geo header from your proxy" />
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, isText }: { label: string; value: number | string; sub: string; isText?: boolean }) {
  return (
    <div className="card p-4">
      <div className="microtype">{label}</div>
      <div className="font-display text-2xl font-extrabold text-ink mt-1 leading-none">
        {isText ? value : fmtNumber(value as number)}
      </div>
      <div className="text-xs text-muted mt-1">{sub}</div>
    </div>
  );
}
