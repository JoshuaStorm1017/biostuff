import { describe, it, expect } from "vitest";
import { THEMES, resolveTheme, getTheme, buttonRadius, type ProfileThemeInput } from "@/lib/themes";

const fromPreset = (preset: string, overrides: Partial<ProfileThemeInput> = {}): ProfileThemeInput => ({
  themePreset: preset,
  bgType: "preset",
  bgColor: null,
  bgGradient: null,
  bgImage: null,
  buttonStyle: null,
  buttonColor: null,
  buttonTextColor: null,
  textColor: null,
  fontKey: null,
  ...overrides,
});

describe("the preset library", () => {
  it("ships at least 8 presets", () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(8);
  });

  it("presets are genuinely distinct (unique backgrounds AND a mix of button shapes)", () => {
    const backgrounds = new Set(THEMES.map((t) => t.background));
    expect(backgrounds.size).toBe(THEMES.length); // no two share a background
    const shapes = new Set(THEMES.map((t) => t.buttonStyle));
    expect(shapes.size).toBeGreaterThanOrEqual(4); // not all the same shape
  });

  it("getTheme falls back to the default for an unknown key", () => {
    expect(getTheme("nonexistent").key).toBe(getTheme(null).key);
  });
});

describe("resolveTheme — preset + custom overrides", () => {
  it("returns the preset look when no overrides are set", () => {
    const r = resolveTheme(fromPreset("midnight"));
    const base = getTheme("midnight");
    expect(r.resolvedBackground).toBe(base.background);
    expect(r.buttonStyle).toBe(base.buttonStyle);
    expect(r.hasImageBg).toBe(false);
  });

  it("a custom solid color overrides the background", () => {
    const r = resolveTheme(fromPreset("midnight", { bgType: "color", bgColor: "#123456" }));
    expect(r.resolvedBackground).toBe("#123456");
  });

  it("a custom gradient overrides the background", () => {
    const grad = "linear-gradient(160deg, #ff7e5f, #7b2ff7)";
    const r = resolveTheme(fromPreset("paper", { bgType: "gradient", bgGradient: grad }));
    expect(r.resolvedBackground).toBe(grad);
  });

  it("an image background sets hasImageBg and a url()", () => {
    const r = resolveTheme(fromPreset("ocean", { bgType: "image", bgImage: "/uploads/x.jpg" }));
    expect(r.hasImageBg).toBe(true);
    expect(r.resolvedBackground).toContain('url("/uploads/x.jpg")');
  });

  it("button style + colors override the preset", () => {
    const r = resolveTheme(fromPreset("midnight", { buttonStyle: "square", buttonColor: "#abcdef", textColor: "#fefefe" }));
    expect(r.buttonStyle).toBe("square");
    expect(r.buttonColor).toBe("#abcdef");
    expect(r.text).toBe("#fefefe");
  });

  it("an unknown font key falls back to the preset font, not a crash", () => {
    const r = resolveTheme(fromPreset("midnight", { fontKey: "not-a-font" }));
    expect(r.fontKey).toBe(getTheme("midnight").fontKey);
  });
});

describe("buttonRadius", () => {
  it("pill is fully rounded, square is 0", () => {
    expect(buttonRadius("pill")).toBe("9999px");
    expect(buttonRadius("square")).toBe("0px");
  });
});
