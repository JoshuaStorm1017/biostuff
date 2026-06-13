import { NextRequest } from "next/server";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";

/**
 * GET /api/profiles/[id]/signups       → JSON list of captured emails
 * GET /api/profiles/[id]/signups?format=csv → CSV download
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;

  const profile = await prisma.profile.findUnique({ where: { id }, select: { handle: true } });
  if (!profile) return Response.json({ error: "Profile not found." }, { status: 404 });

  const signups = await prisma.emailSignup.findMany({
    where: { profileId: id },
    orderBy: { createdAt: "desc" },
    select: { email: true, createdAt: true },
  });

  if (req.nextUrl.searchParams.get("format") === "csv") {
    const csv = toCsv(
      ["email", "subscribed_at"],
      signups.map((s) => [s.email, s.createdAt.toISOString()])
    );
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="biostuff-${profile.handle}-emails.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return Response.json({
    signups: signups.map((s) => ({ email: s.email, createdAt: s.createdAt.toISOString() })),
    count: signups.length,
  });
}

/** DELETE /api/profiles/[id]/signups — clear the list (after exporting). */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized(req))) return unauthorized();
  const { id } = await params;
  const res = await prisma.emailSignup.deleteMany({ where: { profileId: id } });
  return Response.json({ ok: true, deleted: res.count });
}
