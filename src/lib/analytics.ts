import { prisma } from "./db";

/**
 * Analytics aggregation for a single profile — the thing Linktree paywalls.
 * Everything here is computed from the privacy-safe Click / PageView tables
 * (no raw IPs, no cookies). Counts are honest: a "visitor" is a daily salted
 * hash, so unique counts are per-day-deduplicated.
 */

export type TimePoint = { date: string; clicks: number; views: number };
export type NameCount = { name: string; count: number };

export type LinkStat = {
  id: string;
  title: string;
  url: string;
  kind: string;
  enabled: boolean;
  archived: boolean;
  clicks: number;
  uniqueClicks: number;
  ctr: number; // clicks / page views
  lastClickAt: string | null;
};

export type ProfileAnalytics = {
  range: number; // days
  totals: {
    views: number;
    uniqueViews: number;
    clicks: number;
    uniqueClicks: number;
    ctr: number;
    signups: number;
  };
  timeline: TimePoint[];
  links: LinkStat[];
  referrers: NameCount[];
  devices: NameCount[];
  browsers: NameCount[];
  countries: NameCount[];
};

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function emptyTimeline(days: number, end: Date): Map<string, TimePoint> {
  const map = new Map<string, TimePoint>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    map.set(key, { date: key, clicks: 0, views: 0 });
  }
  return map;
}

function tallyTop(values: (string | null)[], limit = 8, directLabel?: string): NameCount[] {
  const counts = new Map<string, number>();
  for (const v of values) {
    const name = v ?? (directLabel ?? "Unknown");
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function getProfileAnalytics(
  profileId: string,
  rangeDays = 30
): Promise<ProfileAnalytics> {
  const now = new Date();
  const since = new Date(now);
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (rangeDays - 1));

  const [views, clicks, links, signups] = await Promise.all([
    prisma.pageView.findMany({
      where: { profileId, ts: { gte: since } },
      select: { ts: true, referrer: true, device: true, browser: true, country: true, visitorHash: true },
    }),
    prisma.click.findMany({
      where: { ts: { gte: since }, link: { profileId } },
      select: {
        ts: true,
        linkId: true,
        referrer: true,
        device: true,
        browser: true,
        country: true,
        visitorHash: true,
      },
    }),
    prisma.link.findMany({
      where: { profileId },
      select: {
        id: true,
        title: true,
        url: true,
        kind: true,
        enabled: true,
        archived: true,
        clickCount: true,
      },
      orderBy: { position: "asc" },
    }),
    prisma.emailSignup.count({ where: { profileId } }),
  ]);

  // Timeline (clicks + views per day)
  const timelineMap = emptyTimeline(rangeDays, now);
  for (const v of views) {
    const k = dayKey(v.ts);
    const p = timelineMap.get(k);
    if (p) p.views++;
  }
  for (const c of clicks) {
    const k = dayKey(c.ts);
    const p = timelineMap.get(k);
    if (p) p.clicks++;
  }
  const timeline = [...timelineMap.values()];

  // Unique visitors (per-day hash already dedupes within a day; across the
  // range we count distinct hashes, an honest lower bound).
  const uniqueViews = new Set(views.map((v) => v.visitorHash).filter(Boolean)).size;
  const uniqueClicks = new Set(clicks.map((c) => c.visitorHash).filter(Boolean)).size;

  // Per-link stats over the window
  const clicksByLink = new Map<string, { total: number; uniques: Set<string>; last: Date | null }>();
  for (const c of clicks) {
    let entry = clicksByLink.get(c.linkId);
    if (!entry) {
      entry = { total: 0, uniques: new Set(), last: null };
      clicksByLink.set(c.linkId, entry);
    }
    entry.total++;
    if (c.visitorHash) entry.uniques.add(c.visitorHash);
    if (!entry.last || c.ts > entry.last) entry.last = c.ts;
  }

  const viewCount = views.length;
  const linkStats: LinkStat[] = links.map((l) => {
    const e = clicksByLink.get(l.id);
    const windowClicks = e?.total ?? 0;
    return {
      id: l.id,
      title: l.title || l.url || "(untitled)",
      url: l.url,
      kind: l.kind,
      enabled: l.enabled,
      archived: l.archived,
      clicks: windowClicks,
      uniqueClicks: e?.uniques.size ?? 0,
      ctr: viewCount > 0 ? windowClicks / viewCount : 0,
      lastClickAt: e?.last ? e.last.toISOString() : null,
    };
  });
  // Most-clicked first, but keep links with zero clicks at the bottom in page order.
  linkStats.sort((a, b) => b.clicks - a.clicks);

  const clickCount = clicks.length;

  return {
    range: rangeDays,
    totals: {
      views: viewCount,
      uniqueViews,
      clicks: clickCount,
      uniqueClicks,
      ctr: viewCount > 0 ? clickCount / viewCount : 0,
      signups,
    },
    timeline,
    links: linkStats,
    referrers: tallyTop(clicks.map((c) => c.referrer), 8, "Direct / none"),
    devices: tallyTop(clicks.map((c) => c.device)),
    browsers: tallyTop(clicks.map((c) => c.browser)),
    countries: tallyTop(
      clicks.map((c) => c.country).filter((c): c is string => Boolean(c)),
      8
    ),
  };
}
