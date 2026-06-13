"use client";
import { useEffect, useState } from "react";

/**
 * A small "Share" affordance for the page's visitors: native share sheet where
 * available, otherwise a QR + copy-link modal. The QR is the page's own URL —
 * handy for printing on a flyer or a table tent. (This is the owner's page; the
 * button carries no BioStuff branding.)
 */
export function ShareButton({
  url,
  name,
  profileId,
}: {
  url: string;
  name: string;
  profileId: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState<string | null>(null);

  // Lazily fetch the QR (the page's own URL) the first time the modal opens.
  useEffect(() => {
    if (!open || qr) return;
    let cancelled = false;
    fetch(`/api/profiles/${profileId}/qr?format=svg&size=512`)
      .then((r) => (r.ok ? r.text() : null))
      .then((svg) => {
        if (!cancelled && svg) setQr(svg);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, qr, profileId]);

  async function onShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch {
        /* user cancelled or unsupported — fall through to modal */
      }
    }
    setOpen(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <button className="bio-share" onClick={onShare} aria-label="Share this page">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
          <line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
        </svg>
        Share
      </button>

      {open ? (
        <div className="bio-modal-backdrop" onClick={() => setOpen(false)} role="dialog" aria-modal="true">
          <div className="bio-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{name}</h3>
            <div className="bio-modal-url">{url}</div>
            <div className="bio-modal-qr" aria-label="QR code for this page">
              {qr ? (
                <div dangerouslySetInnerHTML={{ __html: qr }} />
              ) : (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#999", fontSize: "0.8rem" }}>
                  Generating…
                </div>
              )}
            </div>
            <div className="bio-modal-actions">
              <button className="bio-modal-btn" onClick={copy}>
                {copied ? "Copied!" : "Copy link"}
              </button>
              <a className="bio-modal-btn bio-modal-btn-primary" href={`/api/profiles/${profileId}/qr?format=png&size=1024`} download>
                Download QR
              </a>
            </div>
            <button className="bio-modal-btn" style={{ marginTop: "0.5rem", width: "100%" }} onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
