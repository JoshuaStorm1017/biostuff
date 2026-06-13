import { NextRequest } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/db";
import { baseUrlFromRequest } from "@/lib/base-url";
import { getTheme } from "@/lib/themes";

const SIZES = new Set([256, 512, 1024, 2048]);
const HEX_RE = /^#?[0-9a-fA-F]{6}$/;

/**
 * GET /api/profiles/[id]/qr?format=svg|png&size=512&fg=...&bg=...
 * QR for the page's public URL. Defaults pick legible colors from the theme
 * (dark themes → light QR on dark). No auth: it only encodes a public URL.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const profile = await prisma.profile.findUnique({
    where: { id },
    select: { handle: true, themePreset: true },
  });
  if (!profile) return Response.json({ error: "Profile not found." }, { status: 404 });

  const theme = getTheme(profile.themePreset);
  const sp = req.nextUrl.searchParams;
  const format = sp.get("format") === "png" ? "png" : "svg";
  const sizeParam = Number(sp.get("size") ?? 512);
  const size = SIZES.has(sizeParam) ? sizeParam : 512;

  const fgRaw = sp.get("fg");
  const bgRaw = sp.get("bg");
  const fg = HEX_RE.test(fgRaw ?? "") ? `#${fgRaw!.replace("#", "")}` : theme.dark ? "#ffffff" : "#000000";
  const bg = HEX_RE.test(bgRaw ?? "") ? `#${bgRaw!.replace("#", "")}` : theme.dark ? "#0a0a0a" : "#ffffff";

  const pageUrl = `${baseUrlFromRequest(req)}/${profile.handle}`;
  const opts = {
    errorCorrectionLevel: "M" as const,
    margin: 2,
    width: size,
    color: { dark: fg, light: bg },
  };

  if (format === "png") {
    const buf = await QRCode.toBuffer(pageUrl, { ...opts, type: "png" });
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `inline; filename="biostuff-${profile.handle}.png"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const svg = await QRCode.toString(pageUrl, { ...opts, type: "svg" });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": `inline; filename="biostuff-${profile.handle}.svg"`,
      "Cache-Control": "no-store",
    },
  });
}
