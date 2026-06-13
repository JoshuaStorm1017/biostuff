import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { isLive, scheduleState } from "./schedule";
import type { LinkDTO, ProfileDTO, SocialDTO } from "./types";
import type { ButtonStyle } from "./themes";

type ProfileWith = Prisma.ProfileGetPayload<{
  include: { links: true; socials: true };
}>;
type LinkRow = Prisma.LinkGetPayload<object>;
type SocialRow = Prisma.SocialGetPayload<object>;

export const profileInclude = {
  links: { orderBy: { position: "asc" } },
  socials: { orderBy: { position: "asc" } },
} satisfies Prisma.ProfileInclude;

export function linkToDTO(link: LinkRow, now = new Date()): LinkDTO {
  return {
    id: link.id,
    kind: link.kind as LinkDTO["kind"],
    title: link.title,
    url: link.url,
    emoji: link.emoji,
    thumbnail: link.thumbnail,
    animate: link.animate,
    embedProvider: link.embedProvider,
    enabled: link.enabled,
    archived: link.archived,
    startsAt: link.startsAt?.toISOString() ?? null,
    endsAt: link.endsAt?.toISOString() ?? null,
    position: link.position,
    clickCount: link.clickCount,
    createdAt: link.createdAt.toISOString(),
    live: isLive(link, now),
    state: scheduleState(link, now),
  };
}

export function socialToDTO(s: SocialRow): SocialDTO {
  return { id: s.id, platform: s.platform, url: s.url, position: s.position };
}

export function profileToDTO(p: ProfileWith, now = new Date()): ProfileDTO {
  return {
    id: p.id,
    handle: p.handle,
    displayName: p.displayName,
    bio: p.bio,
    avatar: p.avatar,
    isDefault: p.isDefault,
    themePreset: p.themePreset,
    bgType: p.bgType,
    bgColor: p.bgColor,
    bgGradient: p.bgGradient,
    bgImage: p.bgImage,
    buttonStyle: (p.buttonStyle as ButtonStyle | null) ?? null,
    buttonColor: p.buttonColor,
    buttonTextColor: p.buttonTextColor,
    textColor: p.textColor,
    fontKey: p.fontKey,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    ogImage: p.ogImage,
    emailCapture: p.emailCapture,
    emailCaptureTitle: p.emailCaptureTitle,
    emailCapturePrompt: p.emailCapturePrompt,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    links: p.links.map((l) => linkToDTO(l, now)),
    socials: p.socials.map(socialToDTO),
  };
}

/** Fetch a profile (with links + socials) by handle, or null. */
export async function getProfileByHandle(handle: string): Promise<ProfileWith | null> {
  return prisma.profile.findUnique({
    where: { handle },
    include: profileInclude,
  });
}

/**
 * Fetch a profile for PUBLIC rendering: the DB only returns links that are
 * currently live (enabled, not archived, inside their scheduling window). This
 * guarantees a hidden/scheduled/disabled link never leaves the server — not in
 * the DOM, not buried in the RSC payload, nowhere. The where-clause is the same
 * predicate as schedule.isLive, pushed down to SQL.
 */
export async function getLiveProfileByHandle(
  handle: string,
  now: Date = new Date()
): Promise<ProfileWith | null> {
  return prisma.profile.findUnique({
    where: { handle },
    include: {
      socials: { orderBy: { position: "asc" } },
      links: {
        where: {
          enabled: true,
          archived: false,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
          ],
        },
        orderBy: { position: "asc" },
      },
    },
  });
}

/** Scalar-only profile fields for metadata (no links/socials → nothing extra
 *  gets pulled into the document head's serialization). */
export async function getProfileMeta(handle: string) {
  return prisma.profile.findUnique({
    where: { handle },
    select: {
      handle: true,
      displayName: true,
      bio: true,
      seoTitle: true,
      seoDescription: true,
      ogImage: true,
      themePreset: true,
      bgType: true,
      bgColor: true,
      bgGradient: true,
      bgImage: true,
      buttonStyle: true,
      buttonColor: true,
      buttonTextColor: true,
      textColor: true,
      fontKey: true,
    },
  });
}

/** The default profile that "/" redirects to (falls back to the newest). */
export async function getDefaultProfile(): Promise<ProfileWith | null> {
  const def = await prisma.profile.findFirst({
    where: { isDefault: true },
    include: profileInclude,
  });
  if (def) return def;
  return prisma.profile.findFirst({
    orderBy: { createdAt: "asc" },
    include: profileInclude,
  });
}

/**
 * Make exactly one profile the default. Runs in a transaction so we never end
 * up with zero or two defaults.
 */
export async function setDefaultProfile(profileId: string): Promise<void> {
  await prisma.$transaction([
    prisma.profile.updateMany({ where: { isDefault: true }, data: { isDefault: false } }),
    prisma.profile.update({ where: { id: profileId }, data: { isDefault: true } }),
  ]);
}

/** Append position = (max + 1) so new blocks land at the bottom. */
export async function nextLinkPosition(profileId: string): Promise<number> {
  const last = await prisma.link.findFirst({
    where: { profileId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  return (last?.position ?? 0) + 1;
}

export async function nextSocialPosition(profileId: string): Promise<number> {
  const last = await prisma.social.findFirst({
    where: { profileId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  return (last?.position ?? 0) + 1;
}
