import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { profileToDTO, profileInclude } from "@/lib/profiles";
import { normalizeHandle, validateHandle, handleErrorMessage } from "@/lib/handles";
import { THEME_MAP, FONTS, type ButtonStyle } from "@/lib/themes";

const BUTTON_STYLES = new Set<ButtonStyle>(["rounded", "pill", "outline", "shadow", "square"]);
const BG_TYPES = new Set(["preset", "color", "gradient", "image"]);

/** GET /api/profiles/[id] — full profile (with links + socials). */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;
  const profile = await prisma.profile.findUnique({ where: { id }, include: profileInclude });
  if (!profile) return Response.json({ error: "Profile not found." }, { status: 404 });
  return Response.json({ profile: profileToDTO(profile) });
}

type ProfilePatch = Partial<{
  handle: string;
  displayName: string;
  bio: string;
  avatar: string | null;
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
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  emailCapture: boolean;
  emailCaptureTitle: string;
  emailCapturePrompt: string;
}>;

function cleanColor(v: unknown): string | null {
  if (v === null) return null;
  if (typeof v !== "string") return undefined as unknown as string | null;
  const s = v.trim();
  return s ? s.slice(0, 200) : null;
}

/** PATCH /api/profiles/[id] — update profile + theme. Only provided keys change. */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const exists = await prisma.profile.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return Response.json({ error: "Profile not found." }, { status: 404 });

  let body: ProfilePatch;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const data: Prisma.ProfileUpdateInput = {};

  if (body.handle !== undefined) {
    const handle = normalizeHandle(body.handle);
    const err = validateHandle(handle);
    if (err) return Response.json({ error: handleErrorMessage(err), field: "handle" }, { status: 400 });
    const taken = await prisma.profile.findFirst({
      where: { handle, NOT: { id } },
      select: { id: true },
    });
    if (taken) return Response.json({ error: handleErrorMessage("taken"), field: "handle" }, { status: 400 });
    data.handle = handle;
  }

  if (body.displayName !== undefined) data.displayName = String(body.displayName).slice(0, 120);
  if (body.bio !== undefined) data.bio = String(body.bio).slice(0, 600);
  if (body.avatar !== undefined) data.avatar = body.avatar === null ? null : String(body.avatar).slice(0, 400);

  if (body.themePreset !== undefined) {
    if (!THEME_MAP[body.themePreset])
      return Response.json({ error: "Unknown theme." }, { status: 400 });
    data.themePreset = body.themePreset;
  }
  if (body.bgType !== undefined) {
    if (!BG_TYPES.has(body.bgType))
      return Response.json({ error: "Unknown background type." }, { status: 400 });
    data.bgType = body.bgType;
  }
  if (body.bgColor !== undefined) data.bgColor = cleanColor(body.bgColor);
  if (body.bgGradient !== undefined) data.bgGradient = cleanColor(body.bgGradient);
  if (body.bgImage !== undefined) data.bgImage = body.bgImage === null ? null : String(body.bgImage).slice(0, 400);

  if (body.buttonStyle !== undefined) {
    if (body.buttonStyle === null) data.buttonStyle = null;
    else if (!BUTTON_STYLES.has(body.buttonStyle as ButtonStyle))
      return Response.json({ error: "Unknown button style." }, { status: 400 });
    else data.buttonStyle = body.buttonStyle;
  }
  if (body.buttonColor !== undefined) data.buttonColor = cleanColor(body.buttonColor);
  if (body.buttonTextColor !== undefined) data.buttonTextColor = cleanColor(body.buttonTextColor);
  if (body.textColor !== undefined) data.textColor = cleanColor(body.textColor);
  if (body.fontKey !== undefined) {
    if (body.fontKey !== null && !FONTS[body.fontKey])
      return Response.json({ error: "Unknown font." }, { status: 400 });
    data.fontKey = body.fontKey;
  }

  if (body.seoTitle !== undefined) data.seoTitle = body.seoTitle === null ? null : String(body.seoTitle).slice(0, 200);
  if (body.seoDescription !== undefined)
    data.seoDescription = body.seoDescription === null ? null : String(body.seoDescription).slice(0, 300);
  if (body.ogImage !== undefined) data.ogImage = body.ogImage === null ? null : String(body.ogImage).slice(0, 400);

  if (body.emailCapture !== undefined) data.emailCapture = Boolean(body.emailCapture);
  if (body.emailCaptureTitle !== undefined)
    data.emailCaptureTitle = String(body.emailCaptureTitle).slice(0, 120) || "Join my list";
  if (body.emailCapturePrompt !== undefined)
    data.emailCapturePrompt = String(body.emailCapturePrompt).slice(0, 300);

  const profile = await prisma.profile.update({ where: { id }, data, include: profileInclude });
  return Response.json({ profile: profileToDTO(profile) });
}

/**
 * DELETE /api/profiles/[id] — delete a page (and its links/clicks/views).
 * If it was the default, promote the next page so "/" still resolves.
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const profile = await prisma.profile.findUnique({ where: { id }, select: { id: true, isDefault: true } });
  if (!profile) return Response.json({ error: "Profile not found." }, { status: 404 });

  await prisma.profile.delete({ where: { id } });

  if (profile.isDefault) {
    const next = await prisma.profile.findFirst({ orderBy: { createdAt: "asc" }, select: { id: true } });
    if (next) await prisma.profile.update({ where: { id: next.id }, data: { isDefault: true } });
  }

  return Response.json({ ok: true });
}
