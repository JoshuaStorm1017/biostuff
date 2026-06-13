"use client";
import { useCallback, useState } from "react";
import Link from "next/link";
import type { ProfileDTO, LinkDTO, SocialDTO } from "@/lib/types";
import { LivePreview } from "./LivePreview";
import { ProfilePanel } from "./ProfilePanel";
import { LinksPanel } from "./LinksPanel";
import { SocialPanel } from "./SocialPanel";
import { ThemePanel } from "./ThemePanel";
import { SettingsPanel } from "./ProfileSettingsPanel";
import { PhoneFrame } from "./PhoneFrame";

type Tab = "content" | "design" | "settings";

/**
 * The page editor. Single source of truth for the profile being edited; panels
 * call back with patches and we merge them into state for an instant live
 * preview. Persistence is per-field (each panel debounces its own saves), so
 * there's no global "save" button — edits land as you make them, like Linktree.
 */
export function Editor({ initialProfile, baseUrl }: { initialProfile: ProfileDTO; baseUrl: string }) {
  const [profile, setProfile] = useState<ProfileDTO>(initialProfile);
  const [tab, setTab] = useState<Tab>("content");

  const patchProfile = useCallback((patch: Partial<ProfileDTO>) => {
    setProfile((p) => ({ ...p, ...patch }));
  }, []);

  const setLinks = useCallback((updater: (links: LinkDTO[]) => LinkDTO[]) => {
    setProfile((p) => ({ ...p, links: updater(p.links) }));
  }, []);

  const setSocials = useCallback((updater: (socials: SocialDTO[]) => SocialDTO[]) => {
    setProfile((p) => ({ ...p, socials: updater(p.socials) }));
  }, []);

  const publicUrl = `${baseUrl}/${profile.handle}`;

  return (
    <div className="anim-rise">
      {/* top bar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <Link href="/dashboard" className="btn btn-ghost btn-sm">
          ← Pages
        </Link>
        <div className="min-w-0">
          <div className="font-display font-bold text-ink truncate leading-tight">
            {profile.displayName || `@${profile.handle}`}
          </div>
          <a
            href={`/${profile.handle}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-accent hover:underline"
          >
            {publicUrl.replace(/^https?:\/\//, "")} ↗
          </a>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link href={`/analytics/${profile.id}`} className="btn btn-ghost btn-sm">
            Analytics
          </Link>
          <a href={`/${profile.handle}`} target="_blank" rel="noreferrer" className="btn btn-accent btn-sm">
            View live ↗
          </a>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_minmax(320px,400px)] gap-6 items-start">
        {/* controls */}
        <div className="min-w-0">
          <div className="flex gap-1 mb-5 p-1 bg-surface-2 rounded-lg w-fit">
            {(["content", "design", "settings"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                  tab === t ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "content" ? (
            <div className="space-y-5">
              <ProfilePanel profile={profile} onPatch={patchProfile} />
              <SocialPanel profile={profile} setSocials={setSocials} />
              <LinksPanel profile={profile} setLinks={setLinks} />
            </div>
          ) : null}

          {tab === "design" ? <ThemePanel profile={profile} onPatch={patchProfile} /> : null}

          {tab === "settings" ? (
            <SettingsPanel profile={profile} onPatch={patchProfile} baseUrl={baseUrl} />
          ) : null}
        </div>

        {/* sticky live preview */}
        <div className="lg:sticky lg:top-20">
          <PhoneFrame>
            <LivePreview profile={profile} />
          </PhoneFrame>
          <p className="text-center microtype mt-3">live preview · updates as you type</p>
        </div>
      </div>
    </div>
  );
}
