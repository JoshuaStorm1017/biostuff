/**
 * Handle (public slug) rules — the thing that lives at /[handle].
 *  - 1–32 chars of [a-z0-9_-], stored lowercase
 *  - must not collide with an app route (reserved list)
 */
export const HANDLE_RE = /^[a-z0-9_-]{1,32}$/;

/** Top-level app routes the dynamic /[handle] must never shadow. */
export const RESERVED_HANDLES = new Set([
  "api",
  "c", // click redirect
  "dashboard",
  "edit",
  "analytics",
  "settings",
  "new",
  "admin",
  "login",
  "logout",
  "about",
  "help",
  "support",
  "terms",
  "privacy",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "icon.svg",
  "apple-icon.png",
  "opengraph-image",
  "uploads",
  "_next",
  "404",
  "500",
]);

export type HandleError = "empty" | "invalid" | "reserved" | "taken";

export function normalizeHandle(input: string): string {
  return (input ?? "").trim().toLowerCase();
}

export function validateHandle(handle: string): HandleError | null {
  if (!handle) return "empty";
  if (!HANDLE_RE.test(handle)) return "invalid";
  if (RESERVED_HANDLES.has(handle)) return "reserved";
  return null;
}

export function handleErrorMessage(err: HandleError): string {
  switch (err) {
    case "empty":
      return "Handle is empty.";
    case "invalid":
      return "Handles use 1–32 lowercase letters, numbers, dashes or underscores.";
    case "reserved":
      return "That handle is reserved by the app itself.";
    case "taken":
      return "That handle is already taken.";
  }
}

const ADJ = ["sunny", "cosmic", "wild", "lucid", "golden", "neon", "velvet", "swift", "brave", "lush"];
const NOUN = ["fox", "atlas", "harbor", "ember", "quartz", "willow", "comet", "delta", "orbit", "river"];

/** A friendly default handle suggestion when creating a fresh page. */
export function suggestHandle(): string {
  const a = ADJ[Math.floor(Math.random() * ADJ.length)];
  const n = NOUN[Math.floor(Math.random() * NOUN.length)];
  const d = Math.floor(Math.random() * 90 + 10);
  return `${a}-${n}-${d}`;
}
