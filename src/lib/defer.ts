import { after } from "next/server";

/**
 * Run work after the response has been sent (Next.js `after`).
 * Falls back to fire-and-forget when there's no request scope
 * (unit tests calling route handlers directly).
 */
export function defer(fn: () => Promise<void>): void {
  try {
    after(async () => {
      try {
        await fn();
      } catch (e) {
        console.error("[biostuff] deferred task failed:", e);
      }
    });
  } catch {
    void fn().catch((e) => console.error("[biostuff] deferred task failed:", e));
  }
}
