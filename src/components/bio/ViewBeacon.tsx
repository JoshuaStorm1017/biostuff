"use client";
import { useEffect } from "react";

/**
 * Fires a single page-view beacon on mount. No cookies, no payload beyond the
 * handle — the server derives the profile id and records a privacy-safe view.
 * Guards against React strict-mode double-mount in dev with a session flag.
 */
export function ViewBeacon({ handle }: { handle: string }) {
  useEffect(() => {
    const key = `bs-viewed-${handle}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* sessionStorage unavailable — still send once per mount */
    }
    const ctrl = new AbortController();
    fetch("/api/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ handle }),
      keepalive: true,
      signal: ctrl.signal,
    }).catch(() => {});
    return () => ctrl.abort();
  }, [handle]);

  return null;
}
