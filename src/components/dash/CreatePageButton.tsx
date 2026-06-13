"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/client";
import { THEMES } from "@/lib/themes";
import { Modal } from "./Modal";

export function CreatePageButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [theme, setTheme] = useState(THEMES[0].key);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    try {
      const { profile } = await api.createProfile({
        handle: handle.trim() || undefined,
        displayName: displayName.trim() || undefined,
        themePreset: theme,
      });
      router.push(`/edit/${profile.id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create the page.");
      setBusy(false);
    }
  }

  return (
    <>
      <button className="btn btn-accent" onClick={() => setOpen(true)}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        New page
      </button>

      <Modal open={open} onClose={() => !busy && setOpen(false)} title="Create a new page">
        <div className="space-y-4">
          <div>
            <label className="label">Handle</label>
            <div className="flex items-center gap-1.5">
              <span className="text-sm text-muted font-mono">/</span>
              <input
                className="field field-mono"
                placeholder="leave blank for a random one"
                value={handle}
                onChange={(e) => setHandle(e.target.value.toLowerCase())}
                autoFocus
              />
            </div>
            <p className="text-xs text-muted mt-1">Lowercase letters, numbers, dashes. This is your public URL.</p>
          </div>

          <div>
            <label className="label">Display name</label>
            <input
              className="field"
              placeholder="Your name or brand"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Starter theme</label>
            <div className="grid grid-cols-5 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTheme(t.key)}
                  className="rounded-lg h-12 border-2 transition-transform hover:scale-105"
                  style={{
                    background: t.background,
                    borderColor: theme === t.key ? "var(--accent)" : "transparent",
                    boxShadow: theme === t.key ? "0 0 0 2px var(--accent-soft)" : "none",
                  }}
                  title={t.name}
                  aria-label={t.name}
                  aria-pressed={theme === t.key}
                />
              ))}
            </div>
            <p className="text-xs text-muted mt-1">You can fully customize colors, fonts and buttons after.</p>
          </div>

          {error ? <p className="text-sm text-danger">{error}</p> : null}

          <div className="flex gap-2 justify-end pt-1">
            <button className="btn btn-ghost" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </button>
            <button className="btn btn-accent" onClick={create} disabled={busy}>
              {busy ? "Creating…" : "Create page"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
