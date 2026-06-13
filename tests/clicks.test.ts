import { describe, it, expect } from "vitest";
import {
  referrerHost,
  visitorHash,
  normalizeCountry,
  hitContextFromHeaders,
} from "@/lib/clicks";

describe("referrerHost — referrers reduced to a hostname (privacy)", () => {
  it("keeps only the host, dropping path + query", () => {
    expect(referrerHost("https://news.ycombinator.com/item?id=123")).toBe("news.ycombinator.com");
  });
  it("strips a leading www.", () => {
    expect(referrerHost("https://www.google.com/search?q=secret")).toBe("google.com");
  });
  it("returns null for a missing referrer", () => {
    expect(referrerHost(null)).toBe(null);
  });
  it("returns null for garbage", () => {
    expect(referrerHost("not a url")).toBe(null);
  });
});

describe("visitorHash — salted, daily, non-reversible, never contains the IP", () => {
  const salt = "test-salt";
  const ip = "203.0.113.7";
  const ua = "Mozilla/5.0 Test";
  const day = new Date("2026-06-13T10:00:00Z");

  it("is a 16-char hex string", () => {
    const h = visitorHash(salt, ip, ua, day);
    expect(h).toMatch(/^[0-9a-f]{16}$/);
  });

  it("never embeds the raw IP", () => {
    const h = visitorHash(salt, ip, ua, day);
    expect(h.includes(ip)).toBe(false);
  });

  it("is stable for the same (salt, ip, ua, day)", () => {
    expect(visitorHash(salt, ip, ua, day)).toBe(visitorHash(salt, ip, ua, day));
  });

  it("rotates across days (same visitor, different day → different hash)", () => {
    const day2 = new Date("2026-06-14T10:00:00Z");
    expect(visitorHash(salt, ip, ua, day)).not.toBe(visitorHash(salt, ip, ua, day2));
  });

  it("changes with the salt (so dumps from different instances don't correlate)", () => {
    expect(visitorHash("salt-a", ip, ua, day)).not.toBe(visitorHash("salt-b", ip, ua, day));
  });

  it("distinguishes different IPs on the same day", () => {
    expect(visitorHash(salt, "1.1.1.1", ua, day)).not.toBe(visitorHash(salt, "2.2.2.2", ua, day));
  });

  it("handles a missing IP/UA without throwing", () => {
    expect(visitorHash(salt, null, null, day)).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe("normalizeCountry — only accept clean ISO alpha-2", () => {
  it("uppercases a valid code", () => {
    expect(normalizeCountry("us")).toBe("US");
  });
  it("rejects the unknown placeholders XX and T1", () => {
    expect(normalizeCountry("XX")).toBe(null);
    expect(normalizeCountry("T1")).toBe(null);
  });
  it("rejects non-two-letter input", () => {
    expect(normalizeCountry("USA")).toBe(null);
    expect(normalizeCountry("1")).toBe(null);
  });
  it("returns null for null", () => {
    expect(normalizeCountry(null)).toBe(null);
  });
});

describe("hitContextFromHeaders — extract only what we store", () => {
  it("takes the first IP from x-forwarded-for", () => {
    const h = new Headers({ "x-forwarded-for": "198.51.100.5, 10.0.0.1" });
    expect(hitContextFromHeaders(h).ip).toBe("198.51.100.5");
  });
  it("reads a country header from a known proxy", () => {
    const h = new Headers({ "cf-ipcountry": "DE" });
    expect(hitContextFromHeaders(h).country).toBe("DE");
  });
  it("captures the user-agent + referer", () => {
    const h = new Headers({ "user-agent": "UA", referer: "https://x.com/" });
    const ctx = hitContextFromHeaders(h);
    expect(ctx.userAgent).toBe("UA");
    expect(ctx.referrer).toBe("https://x.com/");
  });
  it("returns nulls when nothing is present", () => {
    const ctx = hitContextFromHeaders(new Headers());
    expect(ctx).toEqual({ userAgent: null, referrer: null, ip: null, country: null });
  });
});
