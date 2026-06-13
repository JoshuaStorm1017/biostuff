"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProfileDTO } from "@/lib/types";
import { api, ApiError } from "@/lib/client";
import { ImageUpload } from "./ImageUpload";
import { QrCard } from "./QrCard";
import { useDebouncedSave, SaveStatus } from "./useDebouncedSave";

/** Page-level settings: handle, SEO/OG, email capture, default, danger zone. */
export function SettingsPanel({
  profile,
  onPatch,
  baseUrl,
}: {
  profile: ProfileDTO;
  onPatch: (patch: Partial<ProfileDTO>) => void;
  baseUrl: string;
}) {
  const router = useRouter();
  const { state, schedule, flush } = useDebouncedSave();
  const [handle, setHandle] = useState(profile.handle);
  const [handleErr, setHandleErr] = useState("");
  const [busy, setBusy] = useState(false);

  function save(patch: Partial<ProfileDTO>, immediate = false) {
    onPatch(patch);
    schedule(async () => {
      await api.updateProfile(profile.id, patch as Record<string, unknown>);
    });
    if (immediate) flush();
  }

  async function saveHandle() {
    const h = handle.trim().toLowerCase();
    if (h === profile.handle) return;
    setBusy(true);
    setHandleErr("");
    try {
      const { profile: updated } = await api.updateProfile(profile.id, { handle: h });
      onPatch({ handle: updated.handle });
      setHandle(updated.handle);
    } catch (e) {
      setHandleErr(e instanceof ApiError ? e.message : "Could not change handle.");
      setHandle(profile.handle);
    } finally {
      setBusy(false);
    }
  }

  async function makeDefault() {
    await api.setDefault(profile.id);
    onPatch({ isDefault: true });
  }

  async function deletePage() {
    if (!confirm(`Delete /${profile.handle} permanently? All its links, clicks, views and signups are removed. This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api.deleteProfile(profile.id);
      router.push("/dashboard");
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Delete failed.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* handle */}
      <section className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-ink">Page address</h2>
          <SaveStatus state={state} />
        </div>
        <label className="label">Handle</label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted font-mono shrink-0">{baseUrl.replace(/^https?:\/\//, "")}/</span>
          <input
            className="field field-mono"
            value={handle}
            onChange={(e) => setHandle(e.target.value.toLowerCase())}
            onBlur={saveHandle}
            onKeyDown={(e) => e.key === "Enter" && saveHandle()}
            disabled={busy}
            spellCheck={false}
          />
        </div>
        {handleErr ? <p className="text-xs text-danger mt-1.5">{handleErr}</p> : null}

        <div className="mt-4 flex items-center gap-2">
          {profile.isDefault ? (
            <span className="chip chip-accent">This is your default page (served at /)</span>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={makeDefault}>
              Make this the default page
            </button>
          )}
        </div>
      </section>

      {/* QR */}
      <QrCard profile={profile} baseUrl={baseUrl} />

      {/* email capture */}
      <section className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-ink">Email capture</h2>
          <button
            className="switch"
            data-on={profile.emailCapture}
            onClick={() => save({ emailCapture: !profile.emailCapture }, true)}
            aria-label="Toggle email capture"
          />
        </div>
        <p className="text-xs text-muted -mt-2">
          A signup block on your page (free here — Linktree paywalls this). Stored locally, export to CSV anytime.
        </p>
        {profile.emailCapture ? (
          <>
            <div>
              <label className="label">Heading</label>
              <input
                className="field"
                value={profile.emailCaptureTitle}
                onChange={(e) => save({ emailCaptureTitle: e.target.value })}
                onBlur={flush}
              />
            </div>
            <div>
              <label className="label">Prompt</label>
              <textarea
                className="field"
                rows={2}
                value={profile.emailCapturePrompt}
                onChange={(e) => save({ emailCapturePrompt: e.target.value })}
                onBlur={flush}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a className="btn btn-ghost btn-sm" href={`/api/profiles/${profile.id}/signups?format=csv`} download>
                ⬇ Export emails (CSV)
              </a>
              <ClearSignups profileId={profile.id} />
            </div>
          </>
        ) : null}
      </section>

      {/* SEO / OG */}
      <section className="card p-5 space-y-4">
        <h2 className="font-display font-bold text-ink">SEO &amp; sharing</h2>
        <p className="text-xs text-muted -mt-2">How your page looks in search results and when shared.</p>
        <div>
          <label className="label">Title (defaults to your name)</label>
          <input
            className="field"
            value={profile.seoTitle ?? ""}
            placeholder={profile.displayName || `@${profile.handle}`}
            onChange={(e) => save({ seoTitle: e.target.value || null })}
            onBlur={flush}
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="field"
            rows={2}
            value={profile.seoDescription ?? ""}
            placeholder={profile.bio || "A short description for search + social previews."}
            onChange={(e) => save({ seoDescription: e.target.value || null })}
            onBlur={flush}
          />
        </div>
        <div>
          <label className="label">Social share image (OG)</label>
          <ImageUpload
            value={profile.ogImage}
            onChange={(url) => save({ ogImage: url }, true)}
            shape="rect"
            label="OG image"
          />
          <p className="text-xs text-muted mt-2">
            Leave blank and we generate one from your theme automatically — 1200×630.
          </p>
        </div>
      </section>

      {/* danger zone */}
      <section className="card p-5 border-danger/40">
        <h2 className="font-display font-bold text-danger mb-1">Delete page</h2>
        <p className="text-xs text-muted mb-3">
          Permanently removes this page and all of its data. No commission was taken, and nothing here can be suspended — but deletion is forever.
        </p>
        <button className="btn btn-danger btn-sm" onClick={deletePage} disabled={busy}>
          Delete /{profile.handle}
        </button>
      </section>
    </div>
  );
}

function ClearSignups({ profileId }: { profileId: string }) {
  const [done, setDone] = useState(false);
  async function clear() {
    if (!confirm("Clear all captured emails for this page? Export first if you need them.")) return;
    await api.clearSignups(profileId);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }
  return (
    <button className="btn btn-sm text-danger" style={{ background: "transparent", borderColor: "transparent" }} onClick={clear}>
      {done ? "Cleared" : "Clear list"}
    </button>
  );
}
