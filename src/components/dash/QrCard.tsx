"use client";
import { useEffect, useState } from "react";
import type { ProfileDTO } from "@/lib/types";
import { getTheme } from "@/lib/themes";

/** QR code for the page's public URL, with color controls + PNG/SVG download. */
export function QrCard({ profile, baseUrl }: { profile: ProfileDTO; baseUrl: string }) {
  const theme = getTheme(profile.themePreset);
  const [fg, setFg] = useState(theme.dark ? "#ffffff" : "#000000");
  const [bg, setBg] = useState(theme.dark ? "#0a0a0a" : "#ffffff");
  const [svg, setSvg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const pageUrl = `${baseUrl}/${profile.handle}`;
  const qrBase = `/api/profiles/${profile.id}/qr`;
  const params = `fg=${fg.replace("#", "")}&bg=${bg.replace("#", "")}`;

  useEffect(() => {
    let cancelled = false;
    fetch(`${qrBase}?format=svg&size=512&${params}`)
      .then((r) => (r.ok ? r.text() : null))
      .then((s) => {
        if (!cancelled && s) setSvg(s);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [qrBase, params]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="card p-5">
      <h2 className="font-display font-bold text-ink mb-3">QR code</h2>
      <div className="flex flex-wrap gap-5 items-start">
        <div
          className="w-32 h-32 rounded-lg overflow-hidden border border-line shrink-0"
          style={{ background: bg }}
          aria-label="QR preview"
        >
          {svg ? <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: svg }} /> : null}
        </div>
        <div className="flex-1 min-w-[12rem] space-y-3">
          <p className="text-xs text-muted">
            Points to <span className="font-mono text-ink-soft">/{profile.handle}</span>. Print it on a flyer, sticker or table tent.
          </p>
          <div className="flex gap-3">
            <label className="text-xs text-ink-soft flex items-center gap-1.5">
              Dots
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-7 h-7 rounded border border-line-strong bg-transparent cursor-pointer" />
            </label>
            <label className="text-xs text-ink-soft flex items-center gap-1.5">
              Background
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-7 h-7 rounded border border-line-strong bg-transparent cursor-pointer" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className="btn btn-accent btn-sm" href={`${qrBase}?format=png&size=1024&${params}`} download>
              PNG
            </a>
            <a className="btn btn-ghost btn-sm" href={`${qrBase}?format=svg&size=1024&${params}`} download>
              SVG
            </a>
            <button className="btn btn-ghost btn-sm" onClick={copyUrl}>
              {copied ? "Copied!" : "Copy URL"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
