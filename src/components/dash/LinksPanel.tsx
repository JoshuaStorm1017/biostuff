"use client";
import { useState } from "react";
import type { ProfileDTO, LinkDTO } from "@/lib/types";
import { api, ApiError } from "@/lib/client";
import { LinkRow } from "./LinkRow";

type AddKind = "link" | "header" | "text" | "embed";

/** The blocks list: add link/header/text/embed, drag to reorder, edit inline. */
export function LinksPanel({
  profile,
  setLinks,
}: {
  profile: ProfileDTO;
  setLinks: (updater: (links: LinkDTO[]) => LinkDTO[]) => void;
}) {
  const links = profile.links;
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const visible = links.filter((l) => showArchived || !l.archived);
  const archivedCount = links.filter((l) => l.archived).length;

  async function addBlock(kind: AddKind) {
    try {
      const body: Record<string, unknown> = { kind };
      if (kind === "link") {
        body.url = "https://";
        body.title = "New link";
      } else if (kind === "embed") {
        body.url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
        body.title = "Embed";
      } else if (kind === "header") {
        body.title = "Section";
      } else {
        body.title = "Add a short description here.";
      }
      const { link } = await api.addLink(profile.id, body);
      setLinks((ls) => [...ls, link]);
    } catch (e) {
      // surface minimally; the row-level forms handle the common cases
      alert(e instanceof ApiError ? e.message : "Could not add block.");
    }
  }

  function onDragStart(id: string) {
    setDragId(id);
  }
  function onDragOver(e: React.DragEvent, id: string) {
    e.preventDefault();
    if (id !== overId) setOverId(id);
  }
  async function onDrop() {
    if (!dragId || !overId || dragId === overId) {
      setDragId(null);
      setOverId(null);
      return;
    }
    // reorder within the full list (preserving archived items' relative spots)
    const ids = links.map((l) => l.id);
    const from = ids.indexOf(dragId);
    const to = ids.indexOf(overId);
    const reordered = [...links];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    setLinks(() => reordered.map((l, i) => ({ ...l, position: i + 1 })));
    setDragId(null);
    setOverId(null);
    try {
      await api.reorderLinks(profile.id, reordered.map((l) => l.id));
    } catch {
      /* the optimistic order stays; a reload would reconcile */
    }
  }

  function patchLink(id: string, patch: Partial<LinkDTO>) {
    setLinks((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }
  function removeLink(id: string) {
    setLinks((ls) => ls.filter((l) => l.id !== id));
  }

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-display font-bold text-ink">Links &amp; blocks</h2>
        <span className="microtype">{links.filter((l) => !l.archived).length} active</span>
      </div>
      <p className="text-xs text-muted mb-4">Drag the handle to reorder. Schedule, animate, or archive any block.</p>

      {/* add buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button className="btn btn-accent btn-sm" onClick={() => addBlock("link")}>
          + Link
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => addBlock("header")}>
          + Header
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => addBlock("text")}>
          + Text
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => addBlock("embed")}>
          + Embed
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-muted text-center py-6">No blocks yet — add your first link above.</p>
      ) : (
        <div className="space-y-2.5">
          {visible.map((link) => (
            <div
              key={link.id}
              draggable
              onDragStart={() => onDragStart(link.id)}
              onDragOver={(e) => onDragOver(e, link.id)}
              onDrop={onDrop}
              onDragEnd={() => {
                setDragId(null);
                setOverId(null);
              }}
              className={`${dragId === link.id ? "dragging" : ""} ${overId === link.id && dragId !== link.id ? "drop-target" : ""}`}
            >
              <LinkRow link={link} onPatch={(p) => patchLink(link.id, p)} onRemove={() => removeLink(link.id)} />
            </div>
          ))}
        </div>
      )}

      {archivedCount > 0 ? (
        <button
          className="mt-4 text-xs font-medium text-muted hover:text-ink transition-colors"
          onClick={() => setShowArchived((v) => !v)}
        >
          {showArchived ? "Hide" : "Show"} {archivedCount} archived
        </button>
      ) : null}
    </section>
  );
}
