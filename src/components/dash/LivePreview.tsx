"use client";
import { resolveTheme } from "@/lib/themes";
import { bioVars } from "@/lib/bio-style";
import { buildEmbed } from "@/lib/embeds";
import { socialIcon, socialHref, socialLabel } from "@/lib/socials";
import type { ProfileDTO, LinkDTO } from "@/lib/types";

/**
 * A faithful, interactive-free preview of the public bio page, rendered from
 * the editor's live state. It reuses the exact same theme resolution + CSS
 * variables (bioVars) and bio.css classes the real page uses, so the preview
 * is pixel-accurate. Links here don't navigate (preview only).
 *
 * `now` is taken once on render so scheduling preview matches the public page.
 */
export function LivePreview({ profile }: { profile: ProfileDTO }) {
  const theme = resolveTheme(profile);
  const style = bioVars(theme);
  const now = Date.now();

  const liveLinks = profile.links.filter((l) => isLiveDTO(l, now));

  const initials =
    (profile.displayName || profile.handle)
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "•";

  return (
    <div className="bio-root" data-img={theme.hasImageBg ? "1" : "0"} style={{ ...style, minHeight: "100%" }}>
      <div className="bio-shell" style={{ paddingTop: "2.5rem", paddingBottom: "2rem" }}>
        {profile.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="bio-avatar" src={profile.avatar} alt="" width={116} height={116} />
        ) : (
          <div className="bio-avatar bio-avatar-fallback" aria-hidden="true">
            {initials}
          </div>
        )}

        <h1 className="bio-name">{profile.displayName || `@${profile.handle}`}</h1>
        {profile.bio ? <p className="bio-bio">{profile.bio}</p> : null}

        {profile.socials.length > 0 ? (
          <div className="bio-socials">
            {profile.socials.map((s) => (
              <span
                key={s.id}
                className="bio-social"
                aria-label={socialLabel(s.platform)}
                title={socialLabel(s.platform)}
                dangerouslySetInnerHTML={{
                  __html: `<svg viewBox="0 0 24 24" aria-hidden="true">${socialIcon(s.platform)}</svg>`,
                }}
              />
            ))}
          </div>
        ) : null}

        <div className="bio-blocks">
          {liveLinks.length === 0 ? (
            <p className="bio-text-block" style={{ opacity: 0.6 }}>
              Add a link to see it here →
            </p>
          ) : null}
          {liveLinks.map((block) => {
            if (block.kind === "header") {
              return (
                <div key={block.id} className="bio-header-block">
                  {block.title}
                </div>
              );
            }
            if (block.kind === "text") {
              return (
                <p key={block.id} className="bio-text-block">
                  {block.title}
                </p>
              );
            }
            if (block.kind === "embed") {
              const embed = buildEmbed(block.url, block.title);
              if (!embed) return null;
              return (
                <div key={block.id} className="bio-embed">
                  {block.title ? <div className="bio-embed-title">{block.title}</div> : null}
                  <div
                    className="bio-embed-frame"
                    style={{ aspectRatio: String(embed.ratio), padding: block.title ? "0.6rem 0.85rem 0.85rem" : "0" }}
                  >
                    <iframe src={embed.src} title={embed.title} loading="lazy" allowFullScreen />
                  </div>
                </div>
              );
            }
            const hasLead = Boolean(block.emoji || block.thumbnail);
            return (
              <span
                key={block.id}
                className="bio-link"
                data-animate={block.animate ? "1" : "0"}
                data-lead={hasLead ? "1" : "0"}
                style={{ cursor: "default" }}
              >
                {block.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="bio-link-thumb" src={block.thumbnail} alt="" width={42} height={42} />
                ) : (
                  <span className="bio-link-emoji" aria-hidden="true">
                    {block.emoji || ""}
                  </span>
                )}
                <span className="bio-link-label">{block.title || block.url || "Untitled link"}</span>
                <span className="bio-link-arrow" aria-hidden="true">
                  →
                </span>
              </span>
            );
          })}

          {profile.emailCapture ? (
            <div className="bio-email">
              <div className="bio-email-title">{profile.emailCaptureTitle}</div>
              {profile.emailCapturePrompt ? <div className="bio-email-prompt">{profile.emailCapturePrompt}</div> : null}
              <div className="bio-email-form">
                <span className="bio-email-input" style={{ opacity: 0.6 }}>
                  you@email.com
                </span>
                <span className="bio-email-btn">Subscribe</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Client-side mirror of schedule.isLive (works on the DTO's ISO strings). */
function isLiveDTO(l: LinkDTO, now: number): boolean {
  if (!l.enabled || l.archived) return false;
  if (l.startsAt && new Date(l.startsAt).getTime() > now) return false;
  if (l.endsAt && new Date(l.endsAt).getTime() <= now) return false;
  return true;
}
