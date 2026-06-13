"use client";
import { useState } from "react";
import type { LinkDTO } from "@/lib/types";
import { api, ApiError } from "@/lib/client";
import { useDebouncedSave, SaveStatus } from "./useDebouncedSave";

const KIND_LABEL: Record<string, string> = {
  link: "Link",
  header: "Header",
  text: "Text",
  embed: "Embed",
};

const STATE_CHIP: Record<LinkDTO["state"], { text: string; cls: string }> = {
  live: { text: "live", cls: "chip-live" },
  scheduled: { text: "scheduled", cls: "chip-warn" },
  ended: { text: "ended", cls: "chip-muted" },
  disabled: { text: "off", cls: "chip-muted" },
  archived: { text: "archived", cls: "chip-muted" },
};

/** Convert an ISO string to the value a datetime-local input expects (local). */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function fromLocalInput(v: string): string | null {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function LinkRow({
  link,
  onPatch,
  onRemove,
}: {
  link: LinkDTO;
  onPatch: (patch: Partial<LinkDTO>) => void;
  onRemove: () => void;
}) {
  const { state, schedule, flush } = useDebouncedSave();
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState("");
  const isLayout = link.kind === "header" || link.kind === "text";

  function save(patch: Record<string, unknown>, local: Partial<LinkDTO>) {
    onPatch(local);
    setError("");
    schedule(async () => {
      try {
        const { link: updated } = await api.updateLink(link.id, patch);
        // reconcile computed fields (live/state/embedProvider) from the server
        onPatch({
          live: updated.live,
          state: updated.state,
          embedProvider: updated.embedProvider,
          url: updated.url,
        });
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Save failed.");
        throw e;
      }
    });
  }

  async function remove() {
    if (!confirm("Delete this block? Its click history goes with it.")) return;
    try {
      await api.deleteLink(link.id);
      onRemove();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Delete failed.");
    }
  }

  const chip = STATE_CHIP[link.state];

  return (
    <div className={`rounded-xl border border-line bg-surface ${link.archived ? "opacity-65" : ""}`}>
      <div className="flex items-center gap-2 p-2.5">
        {/* drag handle */}
        <span className="drag-handle px-1 shrink-0" title="Drag to reorder" aria-label="Drag to reorder">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
          </svg>
        </span>

        {/* emoji (links only) */}
        {link.kind === "link" ? (
          <input
            className="field !w-10 !px-0 text-center text-lg shrink-0"
            value={link.emoji ?? ""}
            placeholder="✨"
            maxLength={4}
            onChange={(e) => save({ emoji: e.target.value || null }, { emoji: e.target.value || null })}
            onBlur={flush}
            aria-label="Emoji"
          />
        ) : null}

        {/* title + url */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2">
            <input
              className="field !py-1.5 font-medium"
              value={link.title}
              placeholder={isLayout ? (link.kind === "header" ? "Section heading" : "Some text…") : "Link title"}
              onChange={(e) => save({ title: e.target.value }, { title: e.target.value })}
              onBlur={flush}
              aria-label="Title"
            />
            <span className={`chip ${chip.cls} shrink-0 hidden sm:inline-flex`}>{chip.text}</span>
          </div>
          {!isLayout ? (
            <input
              className="field field-mono !py-1.5"
              value={link.url}
              placeholder={link.kind === "embed" ? "YouTube / Spotify / Vimeo URL" : "https://…"}
              onChange={(e) => save({ url: e.target.value }, { url: e.target.value })}
              onBlur={flush}
              aria-label="URL"
              spellCheck={false}
            />
          ) : null}
        </div>

        {/* enable toggle */}
        <button
          className="switch shrink-0"
          data-on={link.enabled}
          onClick={() => {
            save({ enabled: !link.enabled }, { enabled: !link.enabled });
            flush();
          }}
          aria-label={link.enabled ? "Disable" : "Enable"}
          title={link.enabled ? "Shown — click to hide" : "Hidden — click to show"}
        />
      </div>

      {/* advanced row */}
      <div className="flex items-center gap-3 px-3 pb-2.5 -mt-0.5">
        <button
          className="text-[0.7rem] font-medium text-muted hover:text-accent transition-colors flex items-center gap-1"
          onClick={() => setExpanded((v) => !v)}
        >
          <span className="microtype">{KIND_LABEL[link.kind]}</span>
          <span>· options {expanded ? "▾" : "▸"}</span>
        </button>
        <div className="ml-auto flex items-center gap-2">
          <SaveStatus state={state} />
          <button className="text-muted hover:text-danger transition-colors" onClick={remove} title="Delete" aria-label="Delete block">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            </svg>
          </button>
        </div>
      </div>

      {error ? <p className="text-xs text-danger px-3 pb-2">{error}</p> : null}

      {expanded ? (
        <div className="px-3 pb-3 pt-1 border-t border-line space-y-3 bg-surface-2/40">
          {link.kind === "link" ? (
            <label className="flex items-center gap-2 text-sm text-ink-soft cursor-pointer">
              <input
                type="checkbox"
                checked={link.animate}
                onChange={(e) => {
                  save({ animate: e.target.checked }, { animate: e.target.checked });
                  flush();
                }}
              />
              Animate (subtle attention pulse)
            </label>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Show from</label>
              <input
                type="datetime-local"
                className="field field-mono !py-1.5"
                value={toLocalInput(link.startsAt)}
                onChange={(e) => save({ startsAt: fromLocalInput(e.target.value) }, { startsAt: fromLocalInput(e.target.value) })}
                onBlur={flush}
              />
            </div>
            <div>
              <label className="label">Hide after</label>
              <input
                type="datetime-local"
                className="field field-mono !py-1.5"
                value={toLocalInput(link.endsAt)}
                onChange={(e) => save({ endsAt: fromLocalInput(e.target.value) }, { endsAt: fromLocalInput(e.target.value) })}
                onBlur={flush}
              />
            </div>
          </div>
          <p className="text-xs text-muted">
            Leave blank for always-on. Scheduling makes a block appear/disappear automatically.
          </p>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted">
              {link.clickCount} click{link.clickCount === 1 ? "" : "s"} all-time
            </span>
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => {
                save({ archived: !link.archived }, { archived: !link.archived });
                flush();
              }}
            >
              {link.archived ? "Restore" : "Archive (keep stats)"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
