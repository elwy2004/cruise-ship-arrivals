"use client";

/**
 * Image loader for next/image.
 *
 * Unsplash photos are resized by Unsplash's own image CDN (as Unsplash's
 * guidelines ask), so each visitor receives a correctly sized, modern-format
 * file. Local images in /public are served as-is, except own photos in
 * /public/photos, which have a smaller -800 copy for small slots.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 72));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    return url.toString();
  }
  // Own photos in /public/photos come in two sizes: x.jpg (1600px) and x-800.jpg.
  if (src.startsWith("/photos/") && width <= 828) {
    return src.replace(/\.jpg$/, "-800.jpg");
  }
  return src;
}
