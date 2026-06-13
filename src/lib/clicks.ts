import { createHash } from "crypto";
import { prisma } from "./db";
import { parseUserAgent } from "./ua";
import { getVisitorSalt } from "./settings";

/**
 * Privacy-first analytics recording (shared by link clicks and page views).
 *
 *  - Raw IPs are NEVER stored. The visitor hash is sha256(salt + day + ip + ua)
 *    truncated to 16 hex chars — enough to count unique visitors per day,
 *    useless for identifying anyone, and it rotates daily by construction.
 *  - Referrers are reduced to a hostname (no paths, no query strings).
 *  - User agents are reduced to device class / browser / OS; the raw string is
 *    dropped.
 *  - Country only when an upstream proxy provides it via a standard header.
 *  - No cookies are ever set.
 */

export type HitContext = {
  userAgent: string | null;
  referrer: string | null;
  ip: string | null;
  country: string | null;
};

/** Extract everything we need from request headers (and nothing more). */
export function hitContextFromHeaders(headers: Headers): HitContext {
  const userAgent = headers.get("user-agent");
  const referrer = headers.get("referer");
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    null;
  const country =
    headers.get("cf-ipcountry") || // Cloudflare
    headers.get("x-vercel-ip-country") || // Vercel
    headers.get("x-country-code") || // generic reverse proxies
    headers.get("cloudfront-viewer-country") || // AWS CloudFront
    null;
  return { userAgent, referrer, ip, country };
}

export function referrerHost(referrer: string | null): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host || null;
  } catch {
    return null;
  }
}

export function visitorHash(
  salt: string,
  ip: string | null,
  ua: string | null,
  date = new Date()
): string {
  const day = date.toISOString().slice(0, 10);
  return createHash("sha256")
    .update(`${salt}|${day}|${ip ?? "noip"}|${ua ?? "noua"}`)
    .digest("hex")
    .slice(0, 16);
}

export function normalizeCountry(country: string | null): string | null {
  if (!country) return null;
  const c = country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c) || c === "XX" || c === "T1") return null;
  return c;
}

/** Reduce a hit context to the privacy-safe fields we actually store. */
async function safeFields(ctx: HitContext, now: Date) {
  const { device, browser, os } = parseUserAgent(ctx.userAgent);
  const salt = await getVisitorSalt();
  return {
    ts: now,
    referrer: referrerHost(ctx.referrer),
    device,
    browser,
    os,
    country: normalizeCountry(ctx.country),
    visitorHash: visitorHash(salt, ctx.ip, ctx.userAgent, now),
  };
}

/** Write a click + bump the link's denormalized counter. */
export async function recordClick(linkId: string, ctx: HitContext): Promise<void> {
  const now = new Date();
  const fields = await safeFields(ctx, now);
  await prisma.$transaction([
    prisma.click.create({ data: { linkId, ...fields } }),
    prisma.link.update({
      where: { id: linkId },
      data: { clickCount: { increment: 1 } },
    }),
  ]);
}

/** Write a page view for a profile. */
export async function recordPageView(profileId: string, ctx: HitContext): Promise<void> {
  const now = new Date();
  const fields = await safeFields(ctx, now);
  await prisma.pageView.create({ data: { profileId, ...fields } });
}
