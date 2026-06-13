import { describe, it, expect } from "vitest";
import { parseUserAgent } from "@/lib/ua";

describe("parseUserAgent — device / browser / OS classification", () => {
  it("classifies an iPhone Safari UA as mobile / Safari / iOS", () => {
    const ua =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
    expect(parseUserAgent(ua)).toMatchObject({ device: "mobile", browser: "Safari", os: "iOS" });
  });

  it("classifies desktop Chrome on Windows", () => {
    const ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
    expect(parseUserAgent(ua)).toMatchObject({ device: "desktop", browser: "Chrome", os: "Windows" });
  });

  it("distinguishes Edge from Chrome (UA contains both)", () => {
    const ua = "Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120.0 Safari/537.36 Edg/120.0";
    expect(parseUserAgent(ua).browser).toBe("Edge");
  });

  it("treats an Android tablet (no 'Mobile') as a tablet", () => {
    const ua = "Mozilla/5.0 (Linux; Android 13; SM-X800) AppleWebKit/537.36 Chrome/120.0 Safari/537.36";
    expect(parseUserAgent(ua).device).toBe("tablet");
  });

  it("flags an Android phone as mobile", () => {
    const ua = "Mozilla/5.0 (Linux; Android 13; Pixel 8 Mobile) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36";
    expect(parseUserAgent(ua).device).toBe("mobile");
  });

  it("classifies known crawlers as bots", () => {
    expect(parseUserAgent("facebookexternalhit/1.1").device).toBe("bot");
    expect(parseUserAgent("Twitterbot/1.0").device).toBe("bot");
  });

  it("classifies CLI tools (curl) as bots", () => {
    expect(parseUserAgent("curl/8.4.0")).toMatchObject({ device: "bot", browser: "curl" });
  });

  it("falls back to Unknown for an empty UA", () => {
    expect(parseUserAgent("")).toMatchObject({ device: "other", browser: "Unknown", os: "Unknown" });
  });
});
