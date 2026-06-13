"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * Debounced autosave. Returns a `schedule(fn)` you call with the save thunk on
 * every edit; it fires `delay` ms after the last call, and exposes a status for
 * a little "Saved" indicator. The latest thunk wins.
 */
export function useDebouncedSave(delay = 600) {
  const [state, setState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<(() => Promise<void>) | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const run = useCallback(async () => {
    const fn = pending.current;
    pending.current = null;
    if (!fn) return;
    setState("saving");
    try {
      await fn();
      if (mounted.current) {
        setState("saved");
        setTimeout(() => mounted.current && setState((s) => (s === "saved" ? "idle" : s)), 1600);
      }
    } catch {
      if (mounted.current) setState("error");
    }
  }, []);

  const schedule = useCallback(
    (fn: () => Promise<void>) => {
      pending.current = fn;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(run, delay);
    },
    [delay, run]
  );

  /** Flush immediately (e.g. on blur) instead of waiting for the debounce. */
  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    void run();
  }, [run]);

  return { state, schedule, flush };
}

export function SaveStatus({ state }: { state: SaveState }) {
  if (state === "idle") return null;
  const map = {
    saving: { text: "Saving…", cls: "text-muted" },
    saved: { text: "✓ Saved", cls: "text-live" },
    error: { text: "Save failed", cls: "text-danger" },
  } as const;
  const s = map[state];
  return <span className={`text-[0.7rem] font-medium ${s.cls}`}>{s.text}</span>;
}
