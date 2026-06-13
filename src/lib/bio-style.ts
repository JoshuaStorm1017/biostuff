import type { CSSProperties } from "react";
import { buttonRadius, FONTS, type ResolvedTheme } from "./themes";

/**
 * Turn a resolved theme into the inline CSS-variable bundle the public page
 * (and the editor preview) read. This is the ONE place theme → pixels happens,
 * so preview and production can never drift.
 */
export function bioVars(theme: ResolvedTheme): CSSProperties {
  const radius = buttonRadius(theme.buttonStyle);
  const font = FONTS[theme.fontKey]?.stack ?? FONTS.inter.stack;

  // Hard offset shadow for the "shadow" (paper) style; soft elsewhere.
  const isShadow = theme.buttonStyle === "shadow";
  const btnShadow = isShadow ? "4px 4px 0 var(--bio-btn-border)" : "none";
  const btnShadowHover = isShadow
    ? "6px 6px 0 var(--bio-btn-border)"
    : "0 10px 26px rgba(0,0,0,0.20)";

  // ring around the avatar reads from the button border for cohesion
  const vars: Record<string, string> = {
    "--bio-bg": theme.resolvedBackground,
    "--bio-text": theme.text,
    "--bio-text-muted": theme.textMuted,
    "--bio-surface": theme.surface,
    "--bio-font": font,
    "--bio-btn-bg": theme.buttonColor,
    "--bio-btn-text": theme.buttonTextColor,
    "--bio-btn-border": theme.buttonBorder,
    "--bio-btn-radius": radius,
    "--bio-btn-shadow": btnShadow,
    "--bio-btn-shadow-hover": btnShadowHover,
    "--bio-avatar-ring": theme.buttonBorder,
  };

  return vars as CSSProperties;
}
