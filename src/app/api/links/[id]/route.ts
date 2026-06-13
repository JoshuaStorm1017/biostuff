import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { buildLinkUpdate, type LinkInput } from "@/lib/links";
import { linkToDTO } from "@/lib/profiles";

/** PATCH /api/links/[id] — edit a block (title/url/emoji/enable/archive/schedule). */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const current = await prisma.link.findUnique({
    where: { id },
    select: { id: true, kind: true, url: true },
  });
  if (!current) return Response.json({ error: "Link not found." }, { status: 404 });

  let body: LinkInput;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const built = buildLinkUpdate(current, body);
  if (!built.ok) return Response.json({ error: built.error, field: built.field }, { status: 400 });

  const link = await prisma.link.update({ where: { id }, data: built.data });
  return Response.json({ link: linkToDTO(link) });
}

/** DELETE /api/links/[id] — remove a block (and its click history). */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;
  const exists = await prisma.link.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return Response.json({ error: "Link not found." }, { status: 404 });
  await prisma.link.delete({ where: { id } });
  return Response.json({ ok: true });
}
