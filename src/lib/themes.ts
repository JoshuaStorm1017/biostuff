/**
 * Theme system for the public bio page.
 *
 * Each preset is a genuinely distinct look — not a hue swap. They differ in
 * background treatment (solid / gradient / mesh), button shape (rounded / pill
 * / outline / hard-shadow / square), button fill vs. translucent, text color,
 * and font pairing. A profile picks a preset and may override any axis.
 *
 * This file is the single source of truth shared by the editor preview, the
 * server-rendered public page, and the seed — so what you design is exactly
 * what ships.
 */

export type ButtonStyle = "rounded" | "pill" | "outline" | "shadow" | "square";
export type BgType = "preset" | "color" | "gradient" | "image";

export type Theme = {
  key: string;
  name: string;
  /** short human description shown in the editor */
  blurb: string;
  /** page background (CSS value: color or gradient) */
  background: string;
  /** primary text color on the page */
  text: string;
  /** secondary / muted text (bio, captions) */
  textMuted: string;
  /** button fill color (or "transparent" for outline styles) */
  buttonColor: string;
  /** button label color */
  buttonTextColor: string;
  /** button border color */
  buttonBorder: string;
  /** the shape language */
  buttonStyle: ButtonStyle;
  /** card surface used for embeds / email block */
  surface: string;
  /** font key into FONTS */
  fontKey: string;
  /** true if this is a dark page (affects QR defaults + meta theme-color) */
  dark: boolean;
};

export const FONTS: Record<string, { name: string; stack: string }> = {
  inter: { name: "Inter", stack: "var(--bio-inter)" },
  grotesk: { name: "Space Grotesk", stack: "var(--bio-grotesk)" },
  serif: { name: "Fraunces", stack: "var(--bio-fraunces)" },
  mono: { name: "JetBrains Mono", stack: "var(--bio-mono)" },
  rounded: { name: "Quicksand", stack: "var(--bio-quicksand)" },
  display: { name: "Bricolage Grotesque", stack: "var(--bio-bricolage)" },
};

export const DEFAULT_FONT = "inter";

export const THEMES: Theme[] = [
  {
    key: "midnight",
    name: "Midnight",
    blurb: "Deep navy, soft glow, pill buttons. The classic.",
    background:
      "radial-gradient(1200px 600px at 50% -10%, #1e2a4a 0%, #0b1020 55%, #070a16 100%)",
    text: "#f5f7ff",
    textMuted: "#a7b0cc",
    buttonColor: "rgba(255,255,255,0.06)",
    buttonTextColor: "#f5f7ff",
    buttonBorder: "rgba(255,255,255,0.16)",
    buttonStyle: "pill",
    surface: "rgba(255,255,255,0.05)",
    fontKey: "inter",
    dark: true,
  },
  {
    key: "sunset",
    name: "Sunset",
    blurb: "Warm coral-to-amber gradient, white rounded cards.",
    background: "linear-gradient(160deg, #ff7e5f 0%, #feb47b 50%, #ffd28a 100%)",
    text: "#3a1d12",
    textMuted: "#7a4a36",
    buttonColor: "#ffffff",
    buttonTextColor: "#b8341a",
    buttonBorder: "#ffffff",
    buttonStyle: "rounded",
    surface: "rgba(255,255,255,0.82)",
    fontKey: "rounded",
    dark: false,
  },
  {
    key: "paper",
    name: "Paper",
    blurb: "Warm off-white, ink text, hard offset shadows.",
    background: "#f4efe6",
    text: "#191613",
    textMuted: "#7d7466",
    buttonColor: "#fdfaf3",
    buttonTextColor: "#191613",
    buttonBorder: "#191613",
    buttonStyle: "shadow",
    surface: "#fdfaf3",
    fontKey: "grotesk",
    dark: false,
  },
  {
    key: "forest",
    name: "Forest",
    blurb: "Mossy greens, cream outline buttons, serif.",
    background: "linear-gradient(180deg, #14392b 0%, #0c241b 100%)",
    text: "#eef5ec",
    textMuted: "#9fc0a6",
    buttonColor: "transparent",
    buttonTextColor: "#eef5ec",
    buttonBorder: "#5f9e6e",
    buttonStyle: "outline",
    surface: "rgba(255,255,255,0.05)",
    fontKey: "serif",
    dark: true,
  },
  {
    key: "bubblegum",
    name: "Bubblegum",
    blurb: "Playful pink mesh, bold white pills, rounded type.",
    background:
      "radial-gradient(900px 500px at 15% 10%, #ffd1ec 0%, transparent 60%), radial-gradient(900px 600px at 85% 90%, #c7d2ff 0%, transparent 55%), #ffeaf6",
    text: "#5b2148",
    textMuted: "#9a5a82",
    buttonColor: "#ff4fa3",
    buttonTextColor: "#ffffff",
    buttonBorder: "#ff4fa3",
    buttonStyle: "pill",
    surface: "rgba(255,255,255,0.7)",
    fontKey: "rounded",
    dark: false,
  },
  {
    key: "mono",
    name: "Mono",
    blurb: "Stark black & white, square buttons, monospace.",
    background: "#0a0a0a",
    text: "#fafafa",
    textMuted: "#9a9a9a",
    buttonColor: "transparent",
    buttonTextColor: "#fafafa",
    buttonBorder: "#3a3a3a",
    buttonStyle: "square",
    surface: "#141414",
    fontKey: "mono",
    dark: true,
  },
  {
    key: "ocean",
    name: "Ocean",
    blurb: "Cyan-to-indigo gradient, frosted glass buttons.",
    background: "linear-gradient(165deg, #2af0ea 0%, #2a6cf0 55%, #5b2af0 100%)",
    text: "#f3fbff",
    textMuted: "#cfe6ff",
    buttonColor: "rgba(255,255,255,0.16)",
    buttonTextColor: "#ffffff",
    buttonBorder: "rgba(255,255,255,0.4)",
    buttonStyle: "rounded",
    surface: "rgba(255,255,255,0.16)",
    fontKey: "grotesk",
    dark: true,
  },
  {
    key: "grape",
    name: "Grape",
    blurb: "Electric purple, neon-lime outline, display font.",
    background:
      "radial-gradient(1000px 700px at 50% 120%, #7b2ff7 0%, #2b0a52 60%, #14062b 100%)",
    text: "#f6efff",
    textMuted: "#c4a7e8",
    buttonColor: "transparent",
    buttonTextColor: "#eaff6b",
    buttonBorder: "#eaff6b",
    buttonStyle: "outline",
    surface: "rgba(255,255,255,0.06)",
    fontKey: "display",
    dark: true,
  },
  {
    key: "sand",
    name: "Sand",
    blurb: "Desert beige & terracotta, soft rounded blocks.",
    background: "linear-gradient(180deg, #f0e0cb 0%, #e7cdb0 100%)",
    text: "#4a2f1c",
    textMuted: "#8a6347",
    buttonColor: "#c4622d",
    buttonTextColor: "#fff6ee",
    buttonBorder: "#c4622d",
    buttonStyle: "rounded",
    surface: "rgba(255,255,255,0.6)",
    fontKey: "serif",
    dark: false,
  },
  {
    key: "matrix",
    name: "Matrix",
    blurb: "Terminal black, phosphor green, monospace square.",
    background:
      "radial-gradient(1100px 700px at 50% 0%, #07210f 0%, #030a06 60%, #010402 100%)",
    text: "#7dffa6",
    textMuted: "#3f9f64",
    buttonColor: "transparent",
    buttonTextColor: "#7dffa6",
    buttonBorder: "#1f7a45",
    buttonStyle: "square",
    surface: "rgba(125,255,166,0.06)",
    fontKey: "mono",
    dark: true,
  },
];

export const THEME_MAP: Record<string, Theme> = Object.fromEntries(
  THEMES.map((t) => [t.key, t])
);

export const DEFAULT_THEME = "midnight";

export function getTheme(key: string | null | undefined): Theme {
  return (key && THEME_MAP[key]) || THEME_MAP[DEFAULT_THEME];
}

/**
 * Resolve a profile's effective look: start from its preset, then apply any
 * non-null custom overrides. Returns a fully-concrete Theme plus the resolved
 * background, so the page and the editor render identically.
 */
export type ProfileThemeInput = {
  themePreset: string;
  bgType: string;
  bgColor: string | null;
  bgGradient: string | null;
  bgImage: string | null;
  buttonStyle: string | null;
  buttonColor: string | null;
  buttonTextColor: string | null;
  textColor: string | null;
  fontKey: string | null;
};

export type ResolvedTheme = Theme & {
  /** final CSS background (may be a color, gradient, or url()) */
  resolvedBackground: string;
  /** true when bg is an image (page adds an overlay scrim for legibility) */
  hasImageBg: boolean;
};

export function resolveTheme(p: ProfileThemeInput): ResolvedTheme {
  const base = getTheme(p.themePreset);

  let resolvedBackground = base.background;
  let hasImageBg = false;
  if (p.bgType === "color" && p.bgColor) {
    resolvedBackground = p.bgColor;
  } else if (p.bgType === "gradient" && p.bgGradient) {
    resolvedBackground = p.bgGradient;
  } else if (p.bgType === "image" && p.bgImage) {
    resolvedBackground = `center / cover no-repeat url("${p.bgImage}")`;
    hasImageBg = true;
  }

  const buttonStyle = (p.buttonStyle as ButtonStyle) || base.buttonStyle;
  const fontKey = (p.fontKey && FONTS[p.fontKey] ? p.fontKey : base.fontKey) || DEFAULT_FONT;

  return {
    ...base,
    resolvedBackground,
    hasImageBg,
    buttonStyle,
    buttonColor: p.buttonColor || base.buttonColor,
    buttonTextColor: p.buttonTextColor || base.buttonTextColor,
    buttonBorder: p.buttonColor || base.buttonBorder,
    text: p.textColor || base.text,
    fontKey,
  };
}

/** Border-radius for a given button shape (px). */
export function buttonRadius(style: ButtonStyle): string {
  switch (style) {
    case "pill":
      return "9999px";
    case "rounded":
      return "14px";
    case "shadow":
      return "10px";
    case "square":
      return "0px";
    case "outline":
      return "10px";
    default:
      return "12px";
  }
}
