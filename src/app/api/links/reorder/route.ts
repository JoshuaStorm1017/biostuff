import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorized, unauthorized } from "@/lib/auth";

/**
 * POST /api/links/reorder — persist a drag-reorder.
 * Body: { profileId, order: string[] }  (link ids in their new top-to-bottom order)
 * Positions are reassigned 1..n; only links belonging to the profile are touched.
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
    return Response.json({ error: "`profileId` and `order` (array of ids) are required." }, { status: 400 });
  }

  // Only reorder links that actually belong to this profile (ignore strays).
  const owned = await prisma.link.findMany({
    where: { profileId: body.profileId },
    select: { id: true },
  });
  const ownedIds = new Set(owned.map((l) => l.id));
  const order = body.order.filter((id) => ownedIds.has(id));

  await prisma.$transaction(
    order.map((id, i) =>
      prisma.link.update({ where: { id }, data: { position: i + 1 } })
    )
  );

  return Response.json({ ok: true, count: order.length });
}
