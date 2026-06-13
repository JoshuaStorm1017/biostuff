/**
 * Social platform registry. Each entry knows its label, a hint for the URL,
 * and an inline SVG path (so the public page ships zero icon-font requests).
 * Icons are simple monochrome glyphs drawn in a 24×24 box, `currentColor`.
 */
export type SocialPlatform = {
  key: string;
  label: string;
  /** placeholder shown in the editor */
  placeholder: string;
  /** SVG inner markup (paths), rendered in a 0 0 24 24 viewBox with currentColor */
  icon: string;
  /** how to turn a handle/value into a full url, when the user types a bare handle */
  toUrl?: (value: string) => string;
};

const I = {
  x: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/>',
  instagram:
    '<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.3"/>',
  tiktok:
    '<path d="M16.5 3c.3 2 1.5 3.6 3.5 4v3c-1.4 0-2.7-.4-3.8-1.1v6.4c0 3.4-2.7 5.7-5.8 5.7-3 0-5.4-2.3-5.4-5.3 0-3 2.4-5.3 5.4-5.3.4 0 .8 0 1.2.1v3.1a2.3 2.3 0 0 0-1.2-.3c-1.3 0-2.4 1-2.4 2.3s1 2.4 2.4 2.4c1.3 0 2.4-1 2.4-2.4V3h3.9Z"/>',
  youtube:
    '<path d="M22.5 7.2a2.8 2.8 0 0 0-1.95-1.97C18.8 4.75 12 4.75 12 4.75s-6.8 0-8.55.48A2.8 2.8 0 0 0 1.5 7.2 29 29 0 0 0 1.02 12 29 29 0 0 0 1.5 16.8a2.8 2.8 0 0 0 1.95 1.97c1.75.48 8.55.48 8.55.48s6.8 0 8.55-.48a2.8 2.8 0 0 0 1.95-1.97A29 29 0 0 0 22.98 12 29 29 0 0 0 22.5 7.2ZM9.9 15.3V8.7l5.7 3.3-5.7 3.3Z"/>',
  github:
    '<path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.48l-.01-1.7c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.37-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9l-.01 2.82c0 .27.18.59.69.48A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z"/>',
  linkedin:
    '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.64h.05c.53-1 1.83-2.05 3.76-2.05 4.02 0 4.76 2.65 4.76 6.09V21h-4v-5.38c0-1.28-.02-2.93-1.78-2.93-1.79 0-2.06 1.4-2.06 2.84V21H9V9Z"/>',
  email:
    '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m3.5 6.5 8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  website:
    '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c2.5 2.5 3.5 6 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-6-3.5-9s1-6.5 3.5-9Z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  facebook:
    '<path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.5-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z"/>',
  threads:
    '<path d="M16.5 11.4c-.1-.05-.2-.1-.3-.14-.18-3.27-1.97-5.14-4.97-5.16h-.04c-1.8 0-3.29.77-4.21 2.16l1.65 1.13c.69-1.04 1.77-1.26 2.56-1.26h.03c.98.01 1.72.3 2.2.85.35.4.58.96.7 1.66a12.6 12.6 0 0 0-2.83-.14c-2.85.16-4.68 1.83-4.56 4.14.06 1.17.64 2.18 1.63 2.83.84.55 1.92.82 3.05.76 1.49-.08 2.66-.65 3.47-1.69.62-.79.99-1.81 1.16-3.09.68.41 1.19.96 1.47 1.61.47 1.12.5 2.95-1 4.45-1.31 1.31-2.89 1.88-5.27 1.9-2.64-.02-4.63-.87-5.93-2.52C5.34 16.45 4.7 14.4 4.68 12c.02-2.4.66-4.45 1.9-6.08C7.88 4.27 9.87 3.42 12.5 3.4c2.65.02 4.67.87 6 2.53.65.81 1.14 1.84 1.46 3.06l1.93-.51c-.39-1.5-1-2.8-1.84-3.85C18.32 2.46 15.76 1.4 12.51 1.38h-.02c-3.24.02-5.74 1.1-7.42 3.2C3.58 6.45 2.82 8.86 2.8 11.99v.02c.02 3.13.78 5.54 2.27 7.41 1.68 2.1 4.18 3.17 7.42 3.2h.02c2.88-.02 4.91-.78 6.58-2.45 2.18-2.18 2.12-4.91 1.4-6.6-.52-1.2-1.5-2.18-2.84-2.83l.07-.02ZM12.2 16.6c-1.25.07-2.55-.49-2.61-1.67-.05-.87.62-1.85 2.69-1.97.24-.01.47-.02.7-.02.75 0 1.46.07 2.1.21-.24 2.98-1.64 3.39-2.88 3.45Z"/>',
  twitch:
    '<path d="M4 3 3 6v13h4v3h3l3-3h4l5-5V3H4Zm16 9-3 3h-5l-3 3v-3H6V5h14v7Zm-3-6h-2v5h2V6Zm-5 0h-2v5h2V6Z"/>',
  bluesky:
    '<path d="M5.5 4.2C8 6.1 10.7 9.9 12 12c1.3-2.1 4-5.9 6.5-7.8 1.8-1.4 4.7-2.4 4.7 1 0 .68-.39 5.7-.62 6.52-.78 2.83-3.64 3.55-6.18 3.12 4.45.76 5.58 3.28 3.14 5.8-4.63 4.78-6.65-1.2-7.17-2.73-.1-.28-.14-.41-.14-.3 0-.11-.05.02-.14.3-.52 1.53-2.54 7.51-7.17 2.73-2.44-2.52-1.3-5.04 3.14-5.8-2.54.43-5.4-.29-6.18-3.12C.8 10.9.4 5.88.4 5.2c0-3.4 2.9-2.4 4.7-1Z"/>',
  patreon:
    '<path d="M15.4 2.4c-4 0-7.3 3.3-7.3 7.3s3.3 7.3 7.3 7.3 7.3-3.3 7.3-7.3-3.3-7.3-7.3-7.3ZM2 2.4h3.6v19.2H2V2.4Z"/>',
  discord:
    '<path d="M20 4.6A18 18 0 0 0 15.6 3l-.2.4a14 14 0 0 1 3.9 1.9c-3.8-1.8-8.6-1.8-12.6 0A14 14 0 0 1 8.6 3.4L8.4 3A18 18 0 0 0 4 4.6C1.5 8.3.8 11.9 1.1 15.5a18 18 0 0 0 5.5 2.8l.5-1.2-.1-.04a12 12 0 0 1-1.7-.8l.4-.3c3.4 1.6 7.1 1.6 10.5 0l.4.3a12 12 0 0 1-1.7.8l-.1.05.5 1.2a18 18 0 0 0 5.5-2.8c.4-4.1-.6-7.7-3.1-10.9ZM8.6 13.5c-1 0-1.9-1-1.9-2.1 0-1.2.8-2.1 1.9-2.1s1.9 1 1.9 2.1c0 1.2-.8 2.1-1.9 2.1Zm6.8 0c-1 0-1.9-1-1.9-2.1 0-1.2.8-2.1 1.9-2.1s1.9 1 1.9 2.1c0 1.2-.8 2.1-1.9 2.1Z"/>',
};

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  { key: "x", label: "X / Twitter", placeholder: "https://x.com/you", icon: I.x },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/you", icon: I.instagram },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@you", icon: I.tiktok },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@you", icon: I.youtube },
  { key: "github", label: "GitHub", placeholder: "https://github.com/you", icon: I.github },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/you", icon: I.linkedin },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/you", icon: I.facebook },
  { key: "threads", label: "Threads", placeholder: "https://threads.net/@you", icon: I.threads },
  { key: "bluesky", label: "Bluesky", placeholder: "https://bsky.app/profile/you", icon: I.bluesky },
  { key: "twitch", label: "Twitch", placeholder: "https://twitch.tv/you", icon: I.twitch },
  { key: "discord", label: "Discord", placeholder: "https://discord.gg/invite", icon: I.discord },
  { key: "patreon", label: "Patreon", placeholder: "https://patreon.com/you", icon: I.patreon },
  {
    key: "email",
    label: "Email",
    placeholder: "you@example.com",
    icon: I.email,
    toUrl: (v) => (v.startsWith("mailto:") ? v : `mailto:${v}`),
  },
  { key: "website", label: "Website", placeholder: "https://yoursite.com", icon: I.website },
];

export const SOCIAL_MAP: Record<string, SocialPlatform> = Object.fromEntries(
  SOCIAL_PLATFORMS.map((p) => [p.key, p])
);

export function socialIcon(key: string): string {
  return SOCIAL_MAP[key]?.icon ?? I.website;
}

export function socialLabel(key: string): string {
  return SOCIAL_MAP[key]?.label ?? key;
}

/** Build the final href for a social entry (handles the mailto: case). */
export function socialHref(platform: string, url: string): string {
  const p = SOCIAL_MAP[platform];
  const v = url.trim();
  if (p?.toUrl) return p.toUrl(v);
  return v;
}
