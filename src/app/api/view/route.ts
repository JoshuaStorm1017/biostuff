import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { hitContextFromHeaders, recordPageView } from "@/lib/clicks";
import { defer } from "@/lib/defer";

/**
 * POST /api/view — record a public page view. Called once per page load by a
 * tiny inline beacon on the bio page (no cookies, privacy-safe context only).
 * Public on purpose — anyone visiting the page may register a view. Bots are
 * classified but still counted (the dashboard can filter them out by device).
 *
 * Body: { handle }  — we resolve to a profile id server-side so a caller can't
 * spray views at an arbitrary id.
 */
export async function POST(req: NextRequest) {
  let body: { handle?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const handle = (body.handle ?? "").trim().toLowerCase();
  if (!handle) return Response.json({ ok: false }, { status: 400 });

  const profile = await prisma.profile.findUnique({ where: { handle }, select: { id: true } });
  if (!profile) return Response.json({ ok: false }, { status: 404 });

  const ctx = hitContextFromHeaders(req.headers);
  defer(() => recordPageView(profile.id, ctx));

  return Response.json({ ok: true });
}
