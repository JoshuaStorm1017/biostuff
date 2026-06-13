"use client";
import { useState } from "react";
import { api } from "@/lib/client";

/** Shows the local API token (masked) with copy + rotate. */
export function TokenPanel({ initialToken }: { initialToken: string }) {
  const [token, setToken] = useState(initialToken);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  async function rotate() {
    if (!confirm("Rotate the API token? Any scripts using the old one will stop working.")) return;
    setBusy(true);
    try {
      const { token: next } = await api.rotateToken();
      setToken(next);
      setRevealed(true);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const shown = revealed ? token : `${token.slice(0, 7)}${"•".repeat(20)}`;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <code className="field field-mono flex-1 min-w-[14rem] !py-2 select-all">{shown}</code>
        <button className="btn btn-ghost btn-sm" onClick={() => setRevealed((v) => !v)}>
          {revealed ? "Hide" : "Reveal"}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={copy}>
          {copied ? "Copied!" : "Copy"}
        </button>
        <button className="btn btn-sm text-danger" style={{ background: "transparent", borderColor: "var(--danger)" }} onClick={rotate} disabled={busy}>
          Rotate
        </button>
      </div>
      <p className="text-xs text-muted">
        Use it as a bearer token for scripted access (the dashboard itself needs no token). It lives only in your
        local database.
      </p>
    </div>
  );
}
