"use client";
import type { ProfileDTO, LinkDTO, SocialDTO, ProfileSummary } from "./types";

/**
 * Tiny typed fetch wrapper for the owner dashboard. Same-origin, so the auth
 * guard accepts these without a token. Throws ApiError on non-2xx with the
 * server's message + field, which the forms surface inline.
 */
export class ApiError extends Error {
  field?: string;
  status: number;
  constructor(message: string, status: number, field?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.field = field;
  }
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const d = (data ?? {}) as { error?: string; field?: string };
    throw new ApiError(d.error || `Request failed (${res.status})`, res.status, d.field);
  }
  return data as T;
}

export const api = {
  // profiles
  listProfiles: () => req<{ profiles: ProfileSummary[] }>("GET", "/api/profiles"),
  getProfile: (id: string) => req<{ profile: ProfileDTO }>("GET", `/api/profiles/${id}`),
  createProfile: (body: { handle?: string; displayName?: string; themePreset?: string }) =>
    req<{ profile: ProfileDTO }>("POST", "/api/profiles", body),
  updateProfile: (id: string, body: Record<string, unknown>) =>
    req<{ profile: ProfileDTO }>("PATCH", `/api/profiles/${id}`, body),
  deleteProfile: (id: string) => req<{ ok: true }>("DELETE", `/api/profiles/${id}`),
  setDefault: (id: string) => req<{ ok: true }>("POST", `/api/profiles/${id}/default`),

  // links
  addLink: (profileId: string, body: Record<string, unknown>) =>
    req<{ link: LinkDTO }>("POST", `/api/profiles/${profileId}/links`, body),
  updateLink: (id: string, body: Record<string, unknown>) =>
    req<{ link: LinkDTO }>("PATCH", `/api/links/${id}`, body),
  deleteLink: (id: string) => req<{ ok: true }>("DELETE", `/api/links/${id}`),
  reorderLinks: (profileId: string, order: string[]) =>
    req<{ ok: true; count: number }>("POST", "/api/links/reorder", { profileId, order }),

  // socials
  addSocial: (profileId: string, body: { platform: string; url: string }) =>
    req<{ social: SocialDTO }>("POST", `/api/profiles/${profileId}/socials`, body),
  updateSocial: (id: string, body: { platform?: string; url?: string }) =>
    req<{ social: SocialDTO }>("PATCH", `/api/socials/${id}`, body),
  deleteSocial: (id: string) => req<{ ok: true }>("DELETE", `/api/socials/${id}`),
  reorderSocials: (profileId: string, order: string[]) =>
    req<{ ok: true }>("POST", "/api/socials/reorder", { profileId, order }),

  // signups
  signupCount: (profileId: string) =>
    req<{ count: number }>("GET", `/api/profiles/${profileId}/signups`),
  clearSignups: (profileId: string) =>
    req<{ ok: true; deleted: number }>("DELETE", `/api/profiles/${profileId}/signups`),

  // token
  rotateToken: () => req<{ token: string }>("POST", "/api/token"),
};

/** Upload a file via multipart; returns the stored URL. */
export async function uploadFile(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || "Upload failed", res.status);
  return data.url as string;
}
