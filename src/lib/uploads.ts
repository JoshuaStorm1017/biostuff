import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

/**
 * Local-first media: avatars, backgrounds, thumbnails, OG images are written to
 * `public/uploads/` on YOUR machine — never an external bucket. We accept a
 * small allow-list of image types and cap the size.
 */
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

const EXT_BY_TYPE: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export type SaveResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export async function saveUpload(file: File): Promise<SaveResult> {
  const type = file.type;
  const ext = EXT_BY_TYPE[type];
  if (!ext) {
    return { ok: false, error: "Unsupported image type (use PNG, JPG, WEBP, GIF or SVG)." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "Image is larger than 8 MB." };
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.byteLength === 0) return { ok: false, error: "Empty file." };

  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return { ok: true, url: `/uploads/${name}` };
}
