import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getProfileMeta, getLiveProfileByHandle } from "@/lib/profiles";
import { getBaseUrl } from "@/lib/base-url";
import { getTheme } from "@/lib/themes";
import { BioPage } from "@/components/bio/BioPage";

export const dynamic = "force-dynamic"; // always reflect the latest edits

type Params = { params: Promise<{ handle: string }> };

export async function generateViewport({ params }: Params): Promise<Viewport> {
  const { handle } = await params;
  const meta = await getProfileMeta(handle.toLowerCase());
  const dark = meta ? getTheme(meta.themePreset).dark : true;
  return { themeColor: dark ? "#0a0a0a" : "#ffffff" };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { handle } = await params;
  const profile = await getProfileMeta(handle.toLowerCase());
  if (!profile) return { title: "Page not found" };

  const base = await getBaseUrl();
  const url = `${base}/${profile.handle}`;

  const title = profile.seoTitle || profile.displayName || `@${profile.handle}`;
  const description =
    profile.seoDescription ||
    profile.bio ||
    `${profile.displayName || profile.handle}'s links — all in one place.`;

  // OG image: explicit upload → generated card (opengraph-image route).
  const ogImage = profile.ogImage ? `${base}${profile.ogImage}` : `${url}/opengraph-image`;

  return {
    title,
    description,
    metadataBase: new URL(base),
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      url,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export default async function PublicProfilePage({ params }: Params) {
  const { handle } = await params;
  // The DB returns ONLY currently-live blocks, so hidden / scheduled / disabled
  // links never leave the server (not in the DOM, not in the RSC payload).
  const profile = await getLiveProfileByHandle(handle.toLowerCase());
  if (!profile) notFound();

  const base = await getBaseUrl();
  return <BioPage profile={profile} baseUrl={base} />;
}
