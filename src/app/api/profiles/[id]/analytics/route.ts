import { NextRequest } from "next/server";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getProfileAnalytics } from "@/lib/analytics";

const RANGES = new Set([7, 14, 30, 90, 365]);

/** GET /api/profiles/[id]/analytics?range=30 — aggregated stats for a page. */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const exists = await prisma.profile.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return Response.json({ error: "Profile not found." }, { status: 404 });

  const r = Number(req.nextUrl.searchParams.get("range") ?? 30);
  const range = RANGES.has(r) ? r : 30;

  const analytics = await getProfileAnalytics(id, range);
  return Response.json({ analytics });
}
