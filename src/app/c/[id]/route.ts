import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isLive } from "@/lib/schedule";
import { hitContextFromHeaders, recordClick } from "@/lib/clicks";
import { defer } from "@/lib/defer";
import { getBaseUrl } from "@/lib/base-url";

/**
 * The hot path: GET /c/[id] → record a click, then 302 to the link's target.
 * Click recording happens AFTER the response is sent (`defer`/`after`), so the
 * redirect is never slowed by analytics. No cookies are set.
 *
 * A link that isn't currently live (disabled, archived, or outside its
 * scheduling window) refuses the redirect — you can't click what isn't shown.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const link = await prisma.link.findUnique({
    where: { id },
    select: {
      id: true,
      kind: true,
      url: true,
      enabled: true,
      archived: true,
      startsAt: true,
      endsAt: true,
    },
  });

  const base = await getBaseUrl();

  if (!link || (link.kind !== "link" && link.kind !== "embed") || !link.url) {
    return Response.redirect(`${base}/`, 302);
  }
  if (!isLive(link)) {
    // Not currently live → send the visitor back to the page rather than 404.
    return Response.redirect(`${base}/`, 302);
  }

  const ctx = hitContextFromHeaders(req.headers);
  defer(() => recordClick(link.id, ctx));

  return new Response(null, {
    status: 302,
    headers: {
      Location: link.url,
      "Cache-Control": "no-store, max-age=0",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}
