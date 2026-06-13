import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { socialToDTO } from "@/lib/profiles";
import { SOCIAL_MAP } from "@/lib/socials";
import { normalizeUrl, isValidEmail } from "@/lib/urls";

/** PATCH /api/socials/[id] — edit a social icon. */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const current = await prisma.social.findUnique({ where: { id }, select: { id: true, platform: true } });
  if (!current) return Response.json({ error: "Social not found." }, { status: 404 });

  let body: { platform?: string; url?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const data: { platform?: string; url?: string } = {};
  const platform = body.platform !== undefined ? body.platform.trim() : current.platform;
  if (body.platform !== undefined) {
    if (!SOCIAL_MAP[platform]) return Response.json({ error: "Unknown platform." }, { status: 400 });
    data.platform = platform;
  }
  if (body.url !== undefined) {
    const rawUrl = body.url.trim();
    if (platform === "email") {
      const addr = rawUrl.replace(/^mailto:/i, "");
      if (!isValidEmail(addr)) return Response.json({ error: "Enter a valid email address.", field: "url" }, { status: 400 });
      data.url = `mailto:${addr}`;
    } else {
      const check = normalizeUrl(rawUrl);
      if (!check.ok) return Response.json({ error: check.error, field: "url" }, { status: 400 });
      data.url = check.url;
    }
  }

  const social = await prisma.social.update({ where: { id }, data });
  return Response.json({ social: socialToDTO(social) });
}

/** DELETE /api/socials/[id] — remove a social icon. */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;
  const exists = await prisma.social.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return Response.json({ error: "Social not found." }, { status: 404 });
  await prisma.social.delete({ where: { id } });
  return Response.json({ ok: true });
}
