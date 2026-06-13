/**
 * Seed: a polished demo bio page (handle "demo") with links, an embed, a
 * scheduled link, a social row, email capture on — plus synthetic page-view +
 * click history so the analytics pages demo instantly.
 *
 * Idempotent — safe to re-run (skips if the demo profile already exists). Also
 * makes sure the API token + visitor salt exist.
 */
import { PrismaClient } from "@prisma/client";
import { createHash, randomBytes, randomInt } from "crypto";
import { detectProvider } from "../src/lib/embeds";

const prisma = new PrismaClient();

const BROWSER_POOL: Array<[string, string, string, number]> = [
  // browser, os, device, weight
  ["Chrome", "Android", "mobile", 26],
  ["Safari", "iOS", "mobile", 24],
  ["Chrome", "Windows", "desktop", 16],
  ["Chrome", "macOS", "desktop", 9],
  ["Safari", "macOS", "desktop", 6],
  ["Samsung Internet", "Android", "mobile", 5],
  ["Firefox", "Windows", "desktop", 3],
  ["Edge", "Windows", "desktop", 4],
  ["Chrome", "iPadOS", "tablet", 2],
  ["Firefox", "Linux", "desktop", 2],
  ["Bot", "Bot", "bot", 1],
];

const REFERRER_POOL: Array<[string | null, number]> = [
  [null, 34], // direct (opened the bio link itself)
  ["instagram.com", 22],
  ["tiktok.com", 14],
  ["x.com", 9],
  ["youtube.com", 7],
  ["google.com", 6],
  ["linkedin.com", 4],
  ["reddit.com", 3],
  ["bsky.app", 2],
];

const COUNTRY_POOL: Array<[string | null, number]> = [
  ["US", 30],
  ["GB", 9],
  ["CA", 7],
  ["AU", 6],
  ["DE", 6],
  ["IN", 6],
  ["BR", 5],
  ["FR", 4],
  ["MX", 3],
  ["JP", 3],
  [null, 12], // self-hosted with no geo proxy header
];

function pick<T>(pool: Array<[T, number]>): T {
  const total = pool.reduce((s, [, w]) => s + w, 0);
  let r = randomInt(total);
  for (const [value, weight] of pool) {
    if ((r -= weight) < 0) return value;
  }
  return pool[0][0];
}

function fakeVisitorHash(salt: string, visitorId: number, day: string): string {
  return createHash("sha256")
    .update(`${salt}|${day}|visitor-${visitorId}`)
    .digest("hex")
    .slice(0, 16);
}

async function ensureSetting(key: string, make: () => string): Promise<string> {
  const existing = await prisma.setting.findUnique({ where: { key } });
  if (existing) return existing.value;
  const value = make();
  await prisma.setting.create({ data: { key, value } });
  return value;
}

const DAY = 24 * 60 * 60 * 1000;

async function main() {
  const token = await ensureSetting("api_token", () => `bio_${randomBytes(24).toString("hex")}`);
  const salt = await ensureSetting("visitor_salt", () => randomBytes(16).toString("hex"));

  const already = await prisma.profile.findUnique({ where: { handle: "demo" } });
  if (already) {
    console.log("Seed: demo profile already present, skipping.");
    console.log(`API token: ${token}`);
    return;
  }

  const now = Date.now();

  const profile = await prisma.profile.create({
    data: {
      handle: "demo",
      displayName: "Remy Sol",
      bio: "Producer & DJ ☀️ new EP out now. Booking, mixes, merch and the newsletter — everything in one place.",
      isDefault: true,
      themePreset: "sunset",
      seoTitle: "Remy Sol — links, music & merch",
      seoDescription: "New EP, mixes, tour dates, merch and the newsletter — all in one place.",
      emailCapture: true,
      emailCaptureTitle: "Get on the list",
      emailCapturePrompt: "Early drops, secret shows, and the occasional mixtape. No spam, ever.",
      socials: {
        create: [
          { platform: "instagram", url: "https://instagram.com/", position: 1 },
          { platform: "tiktok", url: "https://tiktok.com/", position: 2 },
          { platform: "youtube", url: "https://youtube.com/", position: 3 },
          { platform: "x", url: "https://x.com/", position: 4 },
          { platform: "email", url: "mailto:hello@example.com", position: 5 },
        ],
      },
    },
  });

  // Links — including a header, an embed, a scheduled (future) link, and an
  // ended (past) link so every feature is visible in the dashboard.
  const linkSpecs: Array<{
    kind?: string;
    title: string;
    url?: string;
    emoji?: string;
    animate?: boolean;
    startsAt?: Date;
    endsAt?: Date;
    enabled?: boolean;
    // rough popularity weight for synthetic clicks
    weight: number;
  }> = [
    { kind: "header", title: "🎧 Listen", weight: 0 },
    { title: "New EP — “Golden Hour”", url: "https://open.spotify.com/album/1DFixLWuPkv3KT3TnV35m3", emoji: "🔥", animate: true, weight: 30 },
    { kind: "embed", title: "Latest video", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", weight: 8 },
    { title: "Apple Music", url: "https://music.apple.com/", emoji: "🍎", weight: 14 },
    { title: "SoundCloud mixes", url: "https://soundcloud.com/", emoji: "☁️", weight: 12 },
    { kind: "header", title: "🛍️ More", weight: 0 },
    { title: "Tour dates & tickets", url: "https://example.com/tour", emoji: "📅", weight: 18 },
    { title: "Merch store", url: "https://example.com/merch", emoji: "👕", weight: 16 },
    {
      title: "Summer pop-up — RSVP",
      url: "https://example.com/popup",
      emoji: "🎉",
      // starts in 3 days → should NOT show on the public page yet
      startsAt: new Date(now + 3 * DAY),
      weight: 4,
    },
    {
      title: "Spring sale (ended)",
      url: "https://example.com/sale",
      emoji: "🏷️",
      // ended yesterday → should NOT show on the public page
      endsAt: new Date(now - 1 * DAY),
      weight: 6,
    },
    { title: "Book me for an event", url: "https://example.com/booking", emoji: "📩", weight: 9 },
  ];

  let pos = 0;
  const clickableLinks: Array<{ id: string; weight: number }> = [];
  for (const spec of linkSpecs) {
    pos += 1;
    const kind = spec.kind ?? "link";
    const embedProvider = kind === "embed" && spec.url ? detectProvider(spec.url) : null;
    const link = await prisma.link.create({
      data: {
        profileId: profile.id,
        kind,
        title: spec.title,
        url: spec.url ?? "",
        emoji: spec.emoji ?? null,
        animate: spec.animate ?? false,
        embedProvider,
        enabled: spec.enabled ?? true,
        startsAt: spec.startsAt ?? null,
        endsAt: spec.endsAt ?? null,
        position: pos,
      },
    });
    if (spec.weight > 0 && kind !== "header") {
      clickableLinks.push({ id: link.id, weight: spec.weight });
    }
  }

  // ——— Synthetic history: 30 days of page views + clicks ———
  const DAYS = 30;
  const VISITORS = 220;

  type ViewRow = {
    profileId: string;
    ts: Date;
    referrer: string | null;
    device: string;
    browser: string;
    os: string;
    country: string | null;
    visitorHash: string;
  };
  type ClickRow = Omit<ViewRow, "profileId"> & { linkId: string };

  const views: ViewRow[] = [];
  const clicks: ClickRow[] = [];
  const clickTotals = new Map<string, number>();

  const linkWeightTotal = clickableLinks.reduce((s, l) => s + l.weight, 0);
  const pickLink = (): string => {
    let r = randomInt(linkWeightTotal);
    for (const l of clickableLinks) {
      if ((r -= l.weight) < 0) return l.id;
    }
    return clickableLinks[0].id;
  };

  for (let d = DAYS - 1; d >= 0; d--) {
    const anchor = new Date(now - d * DAY);
    anchor.setHours(0, 0, 0, 0);
    const dow = anchor.getDay();

    // base daily views, weekend bump (fans browse on weekends), a mid-run
    // "the EP dropped and a reel went viral" spike.
    let dayViews = 40 + randomInt(30);
    if (dow === 0 || dow === 5 || dow === 6) dayViews = Math.round(dayViews * 1.35);
    if (d === Math.floor(DAYS / 3)) dayViews = Math.round(dayViews * 3.4); // launch spike

    const spanMs = d === 0 ? Math.max(now - anchor.getTime(), 60_000) : DAY - 60_000;

    for (let i = 0; i < dayViews; i++) {
      const [browser, os, device] = pick(
        BROWSER_POOL.map(([b, o, dv, w]) => [[b, o, dv], w] as [[string, string, string], number])
      );
      const ts = new Date(anchor.getTime() + randomInt(spanMs));
      const day = ts.toISOString().slice(0, 10);
      const referrer = pick(REFERRER_POOL);
      const country = pick(COUNTRY_POOL);
      const visitorId = randomInt(VISITORS);
      const vh = fakeVisitorHash(salt, visitorId, day);
      views.push({ profileId: profile.id, ts, referrer, device, browser, os, country, visitorHash: vh });

      // ~38% of viewers click at least one link (healthy bio-page CTR)
      if (Math.random() < 0.38) {
        const nClicks = Math.random() < 0.22 ? 2 : 1;
        for (let c = 0; c < nClicks; c++) {
          const linkId = pickLink();
          const cts = new Date(ts.getTime() + randomInt(45_000));
          clicks.push({ linkId, ts: cts, referrer, device, browser, os, country, visitorHash: vh });
          clickTotals.set(linkId, (clickTotals.get(linkId) ?? 0) + 1);
        }
      }
    }
  }

  // bulk insert
  for (let i = 0; i < views.length; i += 500) {
    await prisma.pageView.createMany({ data: views.slice(i, i + 500) });
  }
  for (let i = 0; i < clicks.length; i += 500) {
    await prisma.click.createMany({ data: clicks.slice(i, i + 500) });
  }
  for (const [linkId, total] of clickTotals) {
    await prisma.link.update({ where: { id: linkId }, data: { clickCount: total } });
  }

  // a few newsletter signups
  const sampleEmails = [
    "alex@example.com",
    "jordan@example.com",
    "sam@example.com",
    "taylor@example.com",
    "casey@example.com",
  ];
  await prisma.emailSignup.createMany({
    data: sampleEmails.map((email, i) => ({
      profileId: profile.id,
      email,
      createdAt: new Date(now - randomInt(DAYS) * DAY - randomInt(DAY)),
    })),
  });

  console.log(`Seed: /demo → "${profile.displayName}" (${linkSpecs.length} blocks)`);
  console.log(`Seed: ${views.length} page views, ${clicks.length} clicks, ${sampleEmails.length} signups`);
  console.log("Seed complete.");
  console.log(`API token: ${token}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
