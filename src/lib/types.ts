/** Shared DTO shapes used by both the API and the client components. */
import type { ButtonStyle } from "./themes";

export type LinkKind = "link" | "header" | "text" | "embed";

export type LinkDTO = {
  id: string;
  kind: LinkKind;
  title: string;
  url: string;
  emoji: string | null;
  thumbnail: string | null;
  animate: boolean;
  embedProvider: string | null;
  enabled: boolean;
  archived: boolean;
  startsAt: string | null;
  endsAt: string | null;
  position: number;
  clickCount: number;
  createdAt: string;
  /** computed: is it currently visible on the public page? */
  live: boolean;
  /** computed: live | scheduled | ended | disabled | archived */
  state: "live" | "scheduled" | "ended" | "disabled" | "archived";
};

export type SocialDTO = {
  id: string;
  platform: string;
  url: string;
  position: number;
};

export type ProfileDTO = {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  avatar: string | null;
  isDefault: boolean;

  themePreset: string;
  bgType: string;
  bgColor: string | null;
  bgGradient: string | null;
  bgImage: string | null;
  buttonStyle: ButtonStyle | null;
  buttonColor: string | null;
  buttonTextColor: string | null;
  textColor: string | null;
  fontKey: string | null;

  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;

  emailCapture: boolean;
  emailCaptureTitle: string;
  emailCapturePrompt: string;

  createdAt: string;
  updatedAt: string;

  links: LinkDTO[];
  socials: SocialDTO[];
};

export type ProfileSummary = {
  id: string;
  handle: string;
  displayName: string;
  avatar: string | null;
  isDefault: boolean;
  themePreset: string;
  linkCount: number;
  clickCount: number;
  viewCount: number;
};
