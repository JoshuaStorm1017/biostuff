/**
 * URL validation + normalization for link blocks.
 *
 * Accepts http(s) URLs only. A bare domain ("example.com/page") gets https://
 * prepended. URL() lowercases the hostname and strips default ports; the
 * path/query/hash are kept exactly as given (they are significant).
 */
export type UrlCheck = { ok: true; url: string } | { ok: false; error: string };

export function normalizeUrl(input: string): UrlCheck {
  const raw = (input ?? "").trim();
  if (!raw) return { ok: false, error: "URL is empty." };
  if (/\s/.test(raw)) return { ok: false, error: "URL contains whitespace." };

  let candidate = raw;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: "That doesn't look like a valid URL." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "Only http(s) links are allowed." };
  }
  if (!parsed.hostname || !parsed.hostname.includes(".")) {
    if (parsed.hostname !== "localhost") {
      return { ok: false, error: "URL needs a valid host (e.g. example.com)." };
    }
  }

  return { ok: true, url: parsed.toString() };
}

/** Loose email check — good enough for a signup form (no RFC theatre). */
export function isValidEmail(email: string): boolean {
  const e = (email ?? "").trim();
  if (e.length < 3 || e.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}
