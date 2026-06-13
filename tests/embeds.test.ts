import { describe, it, expect } from "vitest";
import { detectProvider, buildEmbed } from "@/lib/embeds";

describe("detectProvider", () => {
  it("detects a standard YouTube watch URL", () => {
    expect(detectProvider("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("youtube");
  });
  it("detects a youtu.be short URL", () => {
    expect(detectProvider("https://youtu.be/dQw4w9WgXcQ")).toBe("youtube");
  });
  it("detects a YouTube Shorts URL", () => {
    expect(detectProvider("https://youtube.com/shorts/abc123")).toBe("youtube");
  });
  it("detects a Spotify track", () => {
    expect(detectProvider("https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT")).toBe("spotify");
  });
  it("detects a Vimeo video", () => {
    expect(detectProvider("https://vimeo.com/123456789")).toBe("vimeo");
  });
  it("returns null for a non-embeddable URL", () => {
    expect(detectProvider("https://example.com/page")).toBe(null);
  });
  it("returns null for garbage", () => {
    expect(detectProvider("not a url")).toBe(null);
  });
});

describe("buildEmbed — only ever produces an allow-listed iframe src", () => {
  it("uses the privacy-friendly youtube-nocookie host", () => {
    const e = buildEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ")!;
    expect(e.provider).toBe("youtube");
    expect(e.src).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(e.ratio).toBeCloseTo(16 / 9);
  });

  it("builds a Spotify embed path by type + id", () => {
    const e = buildEmbed("https://open.spotify.com/album/1DFixLWuPkv3KT3TnV35m3")!;
    expect(e.src).toBe("https://open.spotify.com/embed/album/1DFixLWuPkv3KT3TnV35m3");
  });

  it("builds a Vimeo player src", () => {
    const e = buildEmbed("https://vimeo.com/123456789")!;
    expect(e.src).toBe("https://player.vimeo.com/video/123456789");
  });

  it("never reflects an arbitrary pasted URL into the iframe", () => {
    // a non-embeddable link yields null, not an iframe pointing at it
    expect(buildEmbed("https://evil.example/xss")).toBe(null);
  });

  it("ignores extra query params and derives the id safely", () => {
    const e = buildEmbed("https://www.youtube.com/watch?v=abc123&t=42s&list=PL")!;
    expect(e.src).toBe("https://www.youtube-nocookie.com/embed/abc123");
  });
});
