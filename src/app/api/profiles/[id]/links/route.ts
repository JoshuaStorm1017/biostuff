import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { buildLinkCreate, type LinkInput } from "@/lib/links";
import { linkToDTO, nextLinkPosition } from "@/lib/profiles";

/** GET /api/profiles/[id]/links — list a page's blocks (page order). */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;
  const links = await prisma.link.findMany({
    where: { profileId: id },
    orderBy: { position: "asc" },
  });
  return Response.json({ links: links.map((l) => linkToDTO(l)) });
}

/**
 * POST /api/profiles/[id]/links — add a block.
 * Body: { kind?, title?, url?, emoji?, animate?, startsAt?, endsAt? }
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const profile = await prisma.profile.findUnique({ where: { id }, select: { id: true } });
  if (!profile) return Response.json({ error: "Profile not found." }, { status: 404 });

  let body: LinkInput;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const position = await nextLinkPosition(id);
  const built = buildLinkCreate(id, body, position);
  if (!built.ok) return Response.json({ error: built.error, field: built.field }, { status: 400 });

  const link = await prisma.link.create({ data: built.data });
  return Response.json({ link: linkToDTO(link) }, { status: 201 });
}
