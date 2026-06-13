import { resolveTheme } from "@/lib/themes";
import { bioVars } from "@/lib/bio-style";
import { isLive } from "@/lib/schedule";
import { buildEmbed } from "@/lib/embeds";
import { socialIcon, socialHref, socialLabel } from "@/lib/socials";
import type { ProfileWithRelations } from "@/lib/public";
import { EmailCapture } from "./EmailCapture";
import { ShareButton } from "./ShareButton";
import { ViewBeacon } from "./ViewBeacon";

/**
 * The public bio page — a server component. Renders everything from the
 * resolved theme as inline CSS variables, so it ships almost no JS: only three
 * tiny islands (view beacon, email form, share/QR sheet) are client code.
 *
 * Crucially: NO BioStuff branding anywhere. This page is the owner's, full stop.
 */
export function BioPage({
  profile,
  baseUrl,
}: {
  profile: ProfileWithRelations;
  baseUrl: string;
}) {
  const theme = resolveTheme(profile);
  const style = bioVars(theme);
  const now = new Date();

  // Only blocks that are currently live (enabled, not archived, in-window).
  const blocks = profile.links.filter((l) => isLive(l, now));

  const initials =
    (profile.displayName || profile.handle)
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "•";

  const pageUrl = `${baseUrl}/${profile.handle}`;

  let blockDelay = 0;
  const nextDelay = () => {
    blockDelay += 1;
    return { animationDelay: `${0.12 + blockDelay * 0.05}s` };
  };

  return (
    <div className="bio-root" data-fixed-bg="1" data-img={theme.hasImageBg ? "1" : "0"} style={style}>
      <ViewBeacon handle={profile.handle} />
      <div className="bio-shell">
        {/* header */}
        {profile.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="bio-avatar bio-rise"
            src={profile.avatar}
            alt={profile.displayName || profile.handle}
            width={116}
            height={116}
          />
        ) : (
          <div
            className="bio-avatar bio-avatar-fallback bio-rise"
            aria-hidden="true"
          >
            {initials}
          </div>
        )}

        <h1 className="bio-name bio-rise" style={{ animationDelay: "0.05s" }}>
          {profile.displayName || `@${profile.handle}`}
        </h1>
        {profile.bio ? (
          <p className="bio-bio bio-rise" style={{ animationDelay: "0.09s" }}>
            {profile.bio}
          </p>
        ) : null}

        {/* social row */}
        {profile.socials.length > 0 ? (
          <div className="bio-socials bio-rise" style={{ animationDelay: "0.12s" }}>
            {profile.socials.map((s) => (
              <a
                key={s.id}
                className="bio-social"
                href={socialHref(s.platform, s.url)}
                target={s.platform === "email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={socialLabel(s.platform)}
                title={socialLabel(s.platform)}
                dangerouslySetInnerHTML={{
                  __html: `<svg viewBox="0 0 24 24" aria-hidden="true">${socialIcon(s.platform)}</svg>`,
                }}
              />
            ))}
          </div>
        ) : null}

        {/* blocks */}
        <div className="bio-blocks">
          {blocks.map((block) => {
            if (block.kind === "header") {
              return (
                <div key={block.id} className="bio-header-block bio-rise" style={nextDelay()}>
                  {block.title}
                </div>
              );
            }
            if (block.kind === "text") {
              return (
                <p key={block.id} className="bio-text-block bio-rise" style={nextDelay()}>
                  {block.title}
                </p>
              );
            }
            if (block.kind === "embed") {
              const embed = buildEmbed(block.url, block.title || "Embedded media");
              if (!embed) return null;
              return (
                <div key={block.id} className="bio-embed bio-rise" style={nextDelay()}>
                  {block.title ? <div className="bio-embed-title">{block.title}</div> : null}
                  <div
                    className="bio-embed-frame"
                    style={{ aspectRatio: String(embed.ratio), padding: block.title ? "0.6rem 0.85rem 0.85rem" : "0" }}
                  >
                    <iframe
                      src={embed.src}
                      title={embed.title}
                      loading="lazy"
                      allow="accelerometer; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                </div>
              );
            }

            // standard link
            const hasLead = Boolean(block.emoji || block.thumbnail);
            return (
              <a
                key={block.id}
                className="bio-link bio-rise"
                href={`/c/${block.id}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                data-animate={block.animate ? "1" : "0"}
                data-lead={hasLead ? "1" : "0"}
                style={nextDelay()}
              >
                {block.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="bio-link-thumb" src={block.thumbnail} alt="" width={42} height={42} />
                ) : block.emoji ? (
                  <span className="bio-link-emoji" aria-hidden="true">
                    {block.emoji}
                  </span>
                ) : (
                  <span className="bio-link-emoji" aria-hidden="true" />
                )}
                <span className="bio-link-label">{block.title || block.url}</span>
                <span className="bio-link-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            );
          })}

          {/* email capture (renders after links if enabled) */}
          {profile.emailCapture ? (
            <EmailCapture
              handle={profile.handle}
              title={profile.emailCaptureTitle}
              prompt={profile.emailCapturePrompt}
            />
          ) : null}
        </div>

        {/* share / QR — an affordance for the owner's visitors, not branding */}
        <div className="bio-foot">
          <ShareButton
            url={pageUrl}
            name={profile.displayName || profile.handle}
            profileId={profile.id}
          />
        </div>
      </div>
    </div>
  );
}
