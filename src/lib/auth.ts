import { getApiToken } from "./settings";

/**
 * Write-access guard for the API.
 *
 * BioStuff is single-owner and self-hosted, so the rule is simple:
 *  - requests from the app's own UI (same-origin browser fetches) are allowed
 *  - programmatic requests must send `Authorization: Bearer <local token>`
 *    (token lives in the local DB, shown on the /settings page)
 *
 * Public reads (the bio page, click redirect, email signup, page-view beacon)
 * never go through this — only the owner dashboard's mutating API does.
 */
export async function isAuthorized(req: Request): Promise<boolean> {
  const auth = req.headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) {
    const presented = auth.slice(7).trim();
    const token = await getApiToken();
    if (presented === token) return true;
    return false; // wrong token presented — reject even if same-origin
  }

  // Browser same-origin fetch (the app's own UI)
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite === "same-origin") return true;

  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host === host) return true;
    } catch {
      /* fall through */
    }
  }
  return false;
}

export function unauthorized(): Response {
  return Response.json(
    {
      error:
        "Unauthorized. Send `Authorization: Bearer <token>` — find your token on the Settings page.",
    },
    { status: 401 }
  );
}
