/**
 * Embed detection for link blocks. A link whose URL is a YouTube / Spotify /
 * Vimeo resource can render as an inline player on the public page.
 *
 * We only ever produce an iframe `src` from an allow-listed host + a parsed id,
 * never by reflecting the raw URL — so a pasted link can't smuggle in arbitrary
 * embed content.
 */
export type EmbedProvider = "youtube" | "spotify" | "vimeo";

export type Embed = {
  provider: EmbedProvider;
  /** iframe src (privacy-friendly host where one exists) */
  src: string;
  /** aspect ratio as width/height, for the responsive wrapper */
  ratio: number;
  title: string;
};

function ytId(u: URL): string | null {
  const host = u.hostname.replace(/^www\./, "");
  if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
  if (host.endsWith("youtube.com")) {
    if (u.pathname === "/watch") return u.searchParams.get("v");
    const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/);
    if (m) return m[1];
  }
  return null;
}

function vimeoId(u: URL): string | null {
  const host = u.hostname.replace(/^www\./, "");
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/(\d{6,})/);
    if (m) return m[1];
  }
  return null;
}

/** Spotify: track/album/playlist/episode/show/artist → /embed/<type>/<id>. */
function spotifyEmbed(u: URL): { path: string; ratio: number } | null {
  const host = u.hostname.replace(/^www\./, "");
  if (host !== "open.spotify.com") return null;
  const m = u.pathname.match(/^\/(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/);
  if (!m) return null;
  const type = m[1];
  const id = m[2];
  // tracks are compact; everything else gets a taller player
  const ratio = type === "track" || type === "episode" ? 600 / 152 : 600 / 380;
  return { path: `/embed/${type}/${id}`, ratio };
}

export function detectProvider(url: string): EmbedProvider | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (ytId(u)) return "youtube";
  if (spotifyEmbed(u)) return "spotify";
  if (vimeoId(u)) return "vimeo";
  return null;
}

export function buildEmbed(url: string, title = "Embedded media"): Embed | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }

  const yt = ytId(u);
  if (yt) {
    return {
      provider: "youtube",
      // nocookie host = no tracking cookie until play
      src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}`,
      ratio: 16 / 9,
      title,
    };
  }

  const sp = spotifyEmbed(u);
  if (sp) {
    return {
      provider: "spotify",
      src: `https://open.spotify.com${sp.path}`,
      ratio: sp.ratio,
      title,
    };
  }

  const vm = vimeoId(u);
  if (vm) {
    return {
      provider: "vimeo",
      src: `https://player.vimeo.com/video/${encodeURIComponent(vm)}`,
      ratio: 16 / 9,
      title,
    };
  }

  return null;
}
