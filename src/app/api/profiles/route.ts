import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { profileToDTO, profileInclude } from "@/lib/profiles";
import { normalizeHandle, validateHandle, handleErrorMessage, suggestHandle } from "@/lib/handles";
import { DEFAULT_THEME } from "@/lib/themes";
import type { ProfileSummary } from "@/lib/types";

/** GET /api/profiles — list all pages (summary cards for the dashboard). */
export async function GET(req: NextRequest) {
  if (!(await isAuthorized(req))) return unauthorized();

  const profiles = await prisma.profile.findMany({
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    include: {
      _count: { select: { links: true, views: true } },
      links: { select: { clickCount: true } },
    },
  });

  const summaries: ProfileSummary[] = profiles.map((p) => ({
    id: p.id,
    handle: p.handle,
    displayName: p.displayName,
    avatar: p.avatar,
    isDefault: p.isDefault,
    themePreset: p.themePreset,
    linkCount: p._count.links,
    viewCount: p._count.views,
    clickCount: p.links.reduce((s, l) => s + l.clickCount, 0),
  }));

  return Response.json({ profiles: summaries });
}

/**
 * POST /api/profiles — create a new bio page.
 * Body: { handle?, displayName?, bio?, themePreset? }
 */
export async function POST(req: NextRequest) {
  if (!(await isAuthorized(req))) return unauthorized();

  let body: { handle?: string; displayName?: string; bio?: string; themePreset?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  let handle = normalizeHandle(body.handle ?? "");
  if (!handle) {
    // auto-suggest a free handle
    for (let i = 0; i < 25; i++) {
      const candidate = suggestHandle();
      if (!(await prisma.profile.findUnique({ where: { handle: candidate }, select: { id: true } }))) {
        handle = candidate;
        break;
      }
    }
  } else {
    const err = validateHandle(handle);
    if (err) return Response.json({ error: handleErrorMessage(err), field: "handle" }, { status: 400 });
    const taken = await prisma.profile.findUnique({ where: { handle }, select: { id: true } });
    if (taken) return Response.json({ error: handleErrorMessage("taken"), field: "handle" }, { status: 400 });
  }

  const isFirst = (await prisma.profile.count()) === 0;

  const profile = await prisma.profile.create({
    data: {
      handle,
      displayName: body.displayName?.trim() || "Your name",
      bio: body.bio?.trim() || "",
      themePreset: body.themePreset || DEFAULT_THEME,
      isDefault: isFirst, // first page ever becomes the default
    },
    include: profileInclude,
  });

  return Response.json({ profile: profileToDTO(profile) }, { status: 201 });
}
