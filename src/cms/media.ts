import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import { imageSize } from "image-size";
import { db } from "@/lib/db";
import { logActivity, UserError } from "./service";
import type { AdminUser } from "./session";

/**
 * Media storage.
 *
 * Production stores uploads in Vercel Blob (BLOB_READ_WRITE_TOKEN), which is
 * persistent and served from a CDN. Local development stores them in
 * ./.uploads, served by /uploads/[...path]. Production never falls back to the
 * server's disk, which is temporary on Vercel.
 */

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel functions accept request bodies up to ~4.5 MB.

const allowed: Record<string, { ext: string; kind: "image" | "document" | "video" }> = {
  "image/jpeg": { ext: "jpg", kind: "image" },
  "image/png": { ext: "png", kind: "image" },
  "image/webp": { ext: "webp", kind: "image" },
  "image/gif": { ext: "gif", kind: "image" },
  "image/avif": { ext: "avif", kind: "image" },
  "application/pdf": { ext: "pdf", kind: "document" },
  "video/mp4": { ext: "mp4", kind: "video" },
  "video/webm": { ext: "webm", kind: "video" },
};
export const acceptedTypes = Object.keys(allowed);

const LOCAL_DIR = process.env.CMS_LOCAL_UPLOAD_DIR ?? path.join(process.cwd(), ".uploads");

function storageMode(): "blob" | "local" {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.NODE_ENV === "production" && !process.env.CMS_ALLOW_LOCAL_UPLOADS) {
    throw new UserError("Uploads are not configured: set BLOB_READ_WRITE_TOKEN (Vercel Blob). See the README.");
  }
  return "local";
}

/** Checks the real file signature, so a renamed file cannot pass as an image. */
function sniff(buffer: Buffer): string | null {
  const b = buffer;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (b.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (b.subarray(4, 12).toString("ascii") === "ftypavif") return "image/avif";
  if (b.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  if (b.subarray(4, 8).toString("ascii") === "ftyp") return "video/mp4";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "video/webm";
  return null;
}

function safeName(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[^\w.-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "file"
  );
}

type Stored = { url: string; storageKey: string; storage: "blob" | "local" };

async function store(buffer: Buffer, key: string, contentType: string): Promise<Stored> {
  const mode = storageMode();
  if (mode === "blob") {
    const blob = await put(key, buffer, { access: "public", contentType, addRandomSuffix: true });
    return { url: blob.url, storageKey: blob.pathname, storage: "blob" };
  }
  const file = path.join(LOCAL_DIR, key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, buffer);
  return { url: `/uploads/${key}`, storageKey: key, storage: "local" };
}

async function remove(storage: string, storageKey: string | null, url: string) {
  if (!storageKey) return;
  try {
    if (storage === "blob") await del(url);
    else if (storage === "local") await unlink(path.join(LOCAL_DIR, storageKey));
  } catch {
    /* already gone */
  }
}

export async function readLocalUpload(key: string): Promise<Buffer | null> {
  const file = path.resolve(LOCAL_DIR, key);
  if (!file.startsWith(LOCAL_DIR + path.sep)) return null;
  try {
    return await readFile(file);
  } catch {
    return null;
  }
}

async function validateFile(file: File) {
  if (file.size === 0) throw new UserError("The file is empty.");
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UserError(`The file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 4 MB (images are resized in the browser before upload).`);
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = sniff(buffer);
  if (!type || !allowed[type]) throw new UserError("This file type is not supported. Use JPG, PNG, WebP, GIF, AVIF, PDF, MP4 or WebM.");
  let width: number | null = null;
  let height: number | null = null;
  if (allowed[type].kind === "image") {
    try {
      const size = imageSize(buffer);
      width = size.width ?? null;
      height = size.height ?? null;
    } catch {
      throw new UserError("The image could not be read. It may be damaged.");
    }
  }
  return { buffer, type, width, height };
}

export async function uploadMedia(user: AdminUser, file: File, alt: string) {
  const { buffer, type, width, height } = await validateFile(file);
  const name = safeName(file.name.replace(/\.[^.]+$/, ""));
  const stored = await store(buffer, `media/${name}.${allowed[type].ext}`, type);
  const media = await db.media.create({
    data: {
      ...stored,
      filename: file.name.slice(0, 200),
      mimeType: type,
      size: buffer.length,
      width,
      height,
      alt: { en: alt, it: "", es: "" },
      caption: { en: "", it: "", es: "" },
      license: "Owned",
      uploadedById: user.id,
    },
  });
  await logActivity(db, user, "upload", "media", media.id, `Uploaded “${media.filename}”`);
  return media;
}

/** Replaces the file behind a media item; every page using it shows the new file. */
export async function replaceMedia(user: AdminUser, id: string, file: File) {
  const existing = await db.media.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) throw new UserError("This file no longer exists.");
  const { buffer, type, width, height } = await validateFile(file);
  const name = safeName(file.name.replace(/\.[^.]+$/, ""));
  const stored = await store(buffer, `media/${name}.${allowed[type].ext}`, type);
  const media = await db.media.update({
    where: { id },
    data: { ...stored, filename: file.name.slice(0, 200), mimeType: type, size: buffer.length, width, height },
  });
  await remove(existing.storage, existing.storageKey, existing.url);
  await logActivity(db, user, "replace", "media", id, `Replaced the file of “${media.filename}”`);
  return media;
}

export async function mediaUsage(id: string) {
  const uses = await db.mediaUsage.findMany({ where: { mediaId: id, entry: { deletedAt: null } }, include: { entry: true } });
  return uses.map((u) => u.entry);
}

export async function purgeMedia(user: AdminUser, ids: string[]) {
  const items = await db.media.findMany({ where: { id: { in: ids }, deletedAt: { not: null } } });
  for (const m of items) {
    await db.media.delete({ where: { id: m.id } });
    await remove(m.storage, m.storageKey, m.url);
    await logActivity(db, user, "purge", "media", m.id, `Permanently deleted “${m.filename}”`);
  }
  return items.length;
}
