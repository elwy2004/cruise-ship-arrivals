"use client";

/**
 * Prepares a file for upload. Large photos are resized in the browser
 * (longest side 2400 px, WebP) so they stay well under the 4 MB upload limit
 * and load quickly on the site. Other files are sent unchanged.
 */
export async function prepareUpload(file: File): Promise<File> {
  const resizable = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  if (!resizable) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const max = 2400;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

export const acceptAttr = "image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf,video/mp4,video/webm";
