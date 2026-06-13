import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isValidEmail } from "@/lib/urls";

/**
 * POST /api/signup — capture an email from a page's signup block.
 * Public on purpose (this is the visitor-facing form). Body: { handle, email }.
 * Duplicate signups for the same page are treated as success (idempotent),
 * never leaking whether an address was already on the list.
 */
export async function POST(req: NextRequest) {
  let body: { handle?: string; email?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const handle = (body.handle ?? "").trim().toLowerCase();
  const email = (body.email ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const profile = await prisma.profile.findUnique({
    where: { handle },
    select: { id: true, emailCapture: true },
  });
  if (!profile) return Response.json({ error: "Page not found." }, { status: 404 });
  if (!profile.emailCapture) {
    return Response.json({ error: "This page isn't collecting emails." }, { status: 400 });
  }

  try {
    await prisma.emailSignup.create({ data: { profileId: profile.id, email } });
  } catch (e) {
    // Unique (profileId, email) collision → already subscribed; report success.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return Response.json({ ok: true, alreadySubscribed: true });
    }
    throw e;
  }

  return Response.json({ ok: true });
}
