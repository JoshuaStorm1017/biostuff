"use client";
import { useRef, useState } from "react";
import { uploadFile, ApiError } from "@/lib/client";

/**
 * A compact image picker: click to upload (multipart → /api/upload → local
 * file), shows the current image, and a clear button. Calls onChange with the
 * stored URL (or null when cleared).
 */
export function ImageUpload({
  value,
  onChange,
  shape = "circle",
  label,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  shape?: "circle" | "rect";
  label: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadFile(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const radius = shape === "circle" ? "9999px" : "12px";
  const dims = shape === "circle" ? "w-16 h-16" : "w-24 h-16";

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`${dims} flex items-center justify-center border-2 border-dashed border-line-strong bg-surface-2 overflow-hidden hover:border-accent transition-colors`}
        style={{ borderRadius: radius }}
        aria-label={`Upload ${label}`}
        disabled={busy}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-muted" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
        )}
      </button>
      <div className="text-sm">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => inputRef.current?.click()} disabled={busy}>
          {busy ? "Uploading…" : value ? "Replace" : `Upload ${label}`}
        </button>
        {value ? (
          <button type="button" className="btn btn-sm ml-2 text-danger" style={{ background: "transparent", borderColor: "transparent" }} onClick={() => onChange(null)}>
            Remove
          </button>
        ) : null}
        {error ? <p className="text-xs text-danger mt-1">{error}</p> : null}
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="hidden" onChange={onFile} />
    </div>
  );
}
