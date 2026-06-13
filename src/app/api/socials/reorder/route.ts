import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";

/**
 * POST /api/socials/reorder — persist a social-row reorder.
 * Body: { profileId, order: string[] }
 */
export async function POST(req: NextRequest) {
  if (!(await isAuthorized(req))) return unauthorized();

  let body: { profileId?: string; order?: string[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }
  if (!body.profileId || !Array.isArray(body.order)) {
    return Response.json({ error: "`profileId` and `order` are required." }, { status: 400 });
  }

  const owned = await prisma.social.findMany({
    where: { profileId: body.profileId },
    select: { id: true },
  });
  const ownedIds = new Set(owned.map((s) => s.id));
  const order = body.order.filter((id) => ownedIds.has(id));

  await prisma.$transaction(
    order.map((id, i) => prisma.social.update({ where: { id }, data: { position: i + 1 } }))
  );

  return Response.json({ ok: true, count: order.length });
}
