import { Prisma } from "@prisma/client";
import { normalizeUrl } from "./urls";
import { detectProvider } from "./embeds";

export type LinkKind = "link" | "header" | "text" | "embed";
const KINDS = new Set<LinkKind>(["link", "header", "text", "embed"]);

export type LinkInput = Partial<{
  kind: string;
  title: string;
  url: string;
  emoji: string | null;
  thumbnail: string | null;
  animate: boolean;
  enabled: boolean;
  archived: boolean;
  startsAt: string | null;
  endsAt: string | null;
}>;

export type BuildResult =
  | { ok: true; data: Prisma.LinkUncheckedCreateInput }
  | { ok: false; error: string; field?: string };

function parseDate(v: string | null | undefined, field: string):
  | { ok: true; value: Date | null }
  | { ok: false; error: string } {
  if (v === null || v === undefined || v === "") return { ok: true, value: null };
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return { ok: false, error: `Invalid ${field} date.` };
  return { ok: true, value: d };
}

/**
 * Validate + normalize a link block for create. `link` and `embed` kinds need a
 * valid http(s) URL; `header` and `text` are layout-only and just carry a title.
 */
export function buildLinkCreate(profileId: string, input: LinkInput, position: number): BuildResult {
  const kind = (input.kind as LinkKind) ?? "link";
  if (!KINDS.has(kind)) return { ok: false, error: "Unknown block type.", field: "kind" };

  const title = (input.title ?? "").trim().slice(0, 200);
  let url = "";
  let embedProvider: string | null = null;

  if (kind === "link" || kind === "embed") {
    const check = normalizeUrl(input.url ?? "");
    if (!check.ok) return { ok: false, error: check.error, field: "url" };
    url = check.url;
    if (kind === "embed") {
      embedProvider = detectProvider(url);
      if (!embedProvider)
        return {
          ok: false,
          error: "Embeds support YouTube, Spotify and Vimeo links only.",
          field: "url",
        };
    }
  } else {
    // header / text: a title is the whole point
    if (!title) return { ok: false, error: "This block needs some text.", field: "title" };
  }

  const starts = parseDate(input.startsAt, "start");
  if (!starts.ok) return { ok: false, error: starts.error, field: "startsAt" };
  const ends = parseDate(input.endsAt, "end");
  if (!ends.ok) return { ok: false, error: ends.error, field: "endsAt" };
  if (starts.value && ends.value && ends.value.getTime() <= starts.value.getTime()) {
    return { ok: false, error: "End time must be after the start time.", field: "endsAt" };
  }

  return {
    ok: true,
    data: {
      profileId,
      kind,
      title,
      url,
      emoji: input.emoji?.trim()?.slice(0, 16) || null,
      thumbnail: input.thumbnail === null ? null : input.thumbnail?.slice(0, 400) || null,
      animate: Boolean(input.animate),
      embedProvider,
      enabled: input.enabled ?? true,
      archived: input.archived ?? false,
      startsAt: starts.value,
      endsAt: ends.value,
      position,
    },
  };
}

/**
 * Build a partial update from the provided keys. Re-validates URL/embed when the
 * url changes, and recomputes embedProvider for embed blocks.
 */
export function buildLinkUpdate(
  current: { kind: string; url: string },
  input: LinkInput
):
  | { ok: true; data: Prisma.LinkUpdateInput }
  | { ok: false; error: string; field?: string } {
  const data: Prisma.LinkUpdateInput = {};
  const kind = (input.kind as LinkKind | undefined) ?? (current.kind as LinkKind);
  if (input.kind !== undefined && !KINDS.has(kind))
    return { ok: false, error: "Unknown block type.", field: "kind" };
  if (input.kind !== undefined) data.kind = kind;

  if (input.title !== undefined) data.title = String(input.title).trim().slice(0, 200);

  if (input.url !== undefined && (kind === "link" || kind === "embed")) {
    const check = normalizeUrl(input.url ?? "");
    if (!check.ok) return { ok: false, error: check.error, field: "url" };
    data.url = check.url;
    if (kind === "embed") {
      const provider = detectProvider(check.url);
      if (!provider)
        return { ok: false, error: "Embeds support YouTube, Spotify and Vimeo links only.", field: "url" };
      data.embedProvider = provider;
    }
  } else if (input.kind !== undefined && (kind === "header" || kind === "text")) {
    // switching to a layout block clears any URL/embed
    data.url = "";
    data.embedProvider = null;
  }

  if (input.emoji !== undefined) data.emoji = input.emoji === null ? null : String(input.emoji).trim().slice(0, 16) || null;
  if (input.thumbnail !== undefined) data.thumbnail = input.thumbnail === null ? null : String(input.thumbnail).slice(0, 400);
  if (input.animate !== undefined) data.animate = Boolean(input.animate);
  if (input.enabled !== undefined) data.enabled = Boolean(input.enabled);
  if (input.archived !== undefined) data.archived = Boolean(input.archived);

  if (input.startsAt !== undefined) {
    const r = parseDate(input.startsAt, "start");
    if (!r.ok) return { ok: false, error: r.error, field: "startsAt" };
    data.startsAt = r.value;
  }
  if (input.endsAt !== undefined) {
    const r = parseDate(input.endsAt, "end");
    if (!r.ok) return { ok: false, error: r.error, field: "endsAt" };
    data.endsAt = r.value;
  }

  return { ok: true, data };
}
