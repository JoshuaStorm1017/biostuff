import { describe, it, expect } from "vitest";
import { normalizeUrl, isValidEmail } from "@/lib/urls";

describe("normalizeUrl", () => {
  it("accepts a full https URL unchanged (path/query preserved)", () => {
    const r = normalizeUrl("https://example.com/a/b?c=d#e");
    expect(r.ok && r.url).toBe("https://example.com/a/b?c=d#e");
  });
  it("prepends https:// to a bare domain", () => {
    const r = normalizeUrl("example.com/page");
    expect(r.ok && r.url).toBe("https://example.com/page");
  });
  it("lowercases the host but keeps the path case", () => {
    const r = normalizeUrl("HTTPS://Example.COM/Path");
    expect(r.ok && r.url).toBe("https://example.com/Path");
  });
  it("rejects empty", () => {
    expect(normalizeUrl("").ok).toBe(false);
  });
  it("rejects whitespace inside the URL", () => {
    expect(normalizeUrl("https://exa mple.com").ok).toBe(false);
  });
  it("rejects non-http(s) schemes", () => {
    expect(normalizeUrl("ftp://example.com").ok).toBe(false);
    expect(normalizeUrl("javascript:alert(1)").ok).toBe(false);
  });
  it("rejects a host with no dot (except localhost)", () => {
    expect(normalizeUrl("https://nodot").ok).toBe(false);
    expect(normalizeUrl("http://localhost:3000").ok).toBe(true);
  });
});

describe("isValidEmail", () => {
  it("accepts a normal address", () => {
    expect(isValidEmail("fan@example.com")).toBe(true);
  });
  it("rejects missing @ or domain", () => {
    expect(isValidEmail("nope")).toBe(false);
    expect(isValidEmail("nope@")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
  });
  it("rejects whitespace", () => {
    expect(isValidEmail("a b@example.com")).toBe(false);
  });
  it("rejects absurdly long input", () => {
    expect(isValidEmail("a".repeat(250) + "@example.com")).toBe(false);
  });
});
