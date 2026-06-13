"use client";
import { useState } from "react";
import type { ProfileDTO, SocialDTO } from "@/lib/types";
import { api, ApiError } from "@/lib/client";
import { SOCIAL_PLATFORMS, SOCIAL_MAP, socialIcon } from "@/lib/socials";

/** Add / edit / remove social icons in the header row. */
export function SocialPanel({
  profile,
  setSocials,
}: {
  profile: ProfileDTO;
  setSocials: (updater: (socials: SocialDTO[]) => SocialDTO[]) => void;
}) {
  const socials = profile.socials;
  const [platform, setPlatform] = useState(SOCIAL_PLATFORMS[0].key);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function add() {
    if (!url.trim()) return;
    setBusy(true);
    setError("");
    try {
      const { social } = await api.addSocial(profile.id, { platform, url: url.trim() });
      setSocials((s) => [...s, social]);
      setUrl("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not add.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setSocials((s) => s.filter((x) => x.id !== id));
    try {
      await api.deleteSocial(id);
    } catch {
      /* ignore — optimistic */
    }
  }

  return (
    <section className="card p-5">
      <h2 className="font-display font-bold text-ink mb-1">Social icons</h2>
      <p className="text-xs text-muted mb-4">A clean row of icons under your bio.</p>

      {socials.length > 0 ? (
        <div className="flex flex-wrap gap-2 mb-4">
          {socials.map((s) => (
            <div key={s.id} className="flex items-center gap-1.5 chip !py-1 !pl-1.5 !pr-1">
              <span
                className="text-ink"
                dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">${socialIcon(s.platform)}</svg>` }}
              />
              <span className="max-w-[10rem] truncate">{SOCIAL_MAP[s.platform]?.label ?? s.platform}</span>
              <button className="text-muted hover:text-danger ml-0.5" onClick={() => remove(s.id)} aria-label="Remove">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <select
          className="field !w-auto"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          aria-label="Platform"
        >
          {SOCIAL_PLATFORMS.map((p) => (
            <option key={p.key} value={p.key}>
              {p.label}
            </option>
          ))}
        </select>
        <input
          className="field flex-1 min-w-[12rem]"
          placeholder={SOCIAL_MAP[platform]?.placeholder ?? "https://…"}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="btn btn-accent" onClick={add} disabled={busy || !url.trim()}>
          Add
        </button>
      </div>
      {error ? <p className="text-xs text-danger mt-2">{error}</p> : null}
    </section>
  );
}
