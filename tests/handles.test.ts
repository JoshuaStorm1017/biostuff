import { describe, it, expect } from "vitest";
import { validateHandle, normalizeHandle, RESERVED_HANDLES } from "@/lib/handles";

describe("handle validation", () => {
  it("accepts a simple lowercase handle", () => {
    expect(validateHandle("remy")).toBe(null);
  });
  it("accepts dashes, underscores and digits", () => {
    expect(validateHandle("remy_sol-99")).toBe(null);
  });
  it("rejects empty", () => {
    expect(validateHandle("")).toBe("empty");
  });
  it("rejects uppercase (handles are normalized to lowercase first)", () => {
    expect(validateHandle("Remy")).toBe("invalid");
  });
  it("rejects spaces and punctuation", () => {
    expect(validateHandle("remy sol")).toBe("invalid");
    expect(validateHandle("remy.sol")).toBe("invalid");
  });
  it("rejects > 32 chars", () => {
    expect(validateHandle("a".repeat(33))).toBe("invalid");
  });
  it("rejects reserved app routes", () => {
    expect(validateHandle("api")).toBe("reserved");
    expect(validateHandle("dashboard")).toBe("reserved");
    expect(validateHandle("c")).toBe("reserved"); // the click-redirect prefix
  });
});

describe("normalizeHandle", () => {
  it("trims and lowercases", () => {
    expect(normalizeHandle("  ReMy  ")).toBe("remy");
  });
});

describe("reserved set covers the click prefix and api", () => {
  it("includes /c and /api so the dynamic [handle] never shadows them", () => {
    expect(RESERVED_HANDLES.has("c")).toBe(true);
    expect(RESERVED_HANDLES.has("api")).toBe(true);
    expect(RESERVED_HANDLES.has("uploads")).toBe(true);
  });
});
