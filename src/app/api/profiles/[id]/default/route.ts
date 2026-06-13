import { NextRequest } from "next/server";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { setDefaultProfile } from "@/lib/profiles";

/** POST /api/profiles/[id]/default — make this the page "/" redirects to. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const exists = await prisma.profile.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return Response.json({ error: "Profile not found." }, { status: 404 });

  await setDefaultProfile(id);
  return Response.json({ ok: true });
}
