import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { socialToDTO, nextSocialPosition } from "@/lib/profiles";
import { SOCIAL_MAP } from "@/lib/socials";
import { normalizeUrl, isValidEmail } from "@/lib/urls";

/** GET /api/profiles/[id]/socials — list social icons. */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;
  const socials = await prisma.social.findMany({
    where: { profileId: id },
    orderBy: { position: "asc" },
  });
  return Response.json({ socials: socials.map(socialToDTO) });
}

/** POST /api/profiles/[id]/socials — add a social icon. Body: { platform, url }. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const profile = await prisma.profile.findUnique({ where: { id }, select: { id: true } });
  if (!profile) return Response.json({ error: "Profile not found." }, { status: 404 });

  let body: { platform?: string; url?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const platform = (body.platform ?? "").trim();
  if (!SOCIAL_MAP[platform]) return Response.json({ error: "Unknown platform." }, { status: 400 });

  const rawUrl = (body.url ?? "").trim();
  if (!rawUrl) return Response.json({ error: "URL is required.", field: "url" }, { status: 400 });

  // email is validated as an address; everything else as an http(s) URL
  let url: string;
  if (platform === "email") {
    const addr = rawUrl.replace(/^mailto:/i, "");
    if (!isValidEmail(addr)) return Response.json({ error: "Enter a valid email address.", field: "url" }, { status: 400 });
    url = `mailto:${addr}`;
  } else {
    const check = normalizeUrl(rawUrl);
    if (!check.ok) return Response.json({ error: check.error, field: "url" }, { status: 400 });
    url = check.url;
  }

  const position = await nextSocialPosition(id);
  const social = await prisma.social.create({ data: { profileId: id, platform, url, position } });
  return Response.json({ social: socialToDTO(social) }, { status: 201 });
}
