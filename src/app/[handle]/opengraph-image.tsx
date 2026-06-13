import { ImageResponse } from "next/og";
import { getProfileByHandle } from "@/lib/profiles";
import { resolveTheme } from "@/lib/themes";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Bio page";

/**
 * Generated OG card for a page (used when the owner hasn't uploaded a custom
 * one). Renders the page's own theme colors + name + bio, so a shared link
 * unfurls on the owner's brand — never with BioStuff branding.
 */
export default async function Og({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const profile = await getProfileByHandle(handle.toLowerCase());

  if (!profile) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0a0a0a",
            color: "#fff",
            fontSize: 48,
          }}
        >
          Page not found
        </div>
      ),
      size
    );
  }

  const theme = resolveTheme(profile);
  // ImageResponse can't render CSS gradients with the same parser the browser
  // uses for every preset, so fall back to a flat color drawn from the theme.
  const flatBg = theme.dark ? "#0c0f1a" : "#f4efe6";
  const bg =
    profile.bgType === "color" && profile.bgColor ? profile.bgColor : flatBg;

  const name = profile.displayName || `@${profile.handle}`;
  const bio =
    profile.seoDescription || profile.bio || `${profile.handle}'s links — all in one place.`;
  const initials =
    name
      .replace(/^@/, "")
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "•";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: bg,
          color: theme.text,
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: 168,
            height: 168,
            borderRadius: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: theme.buttonColor === "transparent" ? theme.surface : theme.buttonColor,
            color: theme.buttonTextColor,
            border: `4px solid ${theme.buttonBorder}`,
            fontSize: 72,
            fontWeight: 800,
          }}
        >
          {initials}
        </div>
        <div style={{ marginTop: 36, fontSize: 64, fontWeight: 800, textAlign: "center", letterSpacing: "-0.02em" }}>
          {name}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 30,
            color: theme.textMuted,
            textAlign: "center",
            maxWidth: 820,
            lineHeight: 1.4,
            display: "flex",
          }}
        >
          {bio.length > 140 ? bio.slice(0, 137) + "…" : bio}
        </div>
      </div>
    ),
    size
  );
}
