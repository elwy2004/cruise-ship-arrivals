import { site } from "@/content/site";

/** Absolute 1200×630 sharing-image URL. Unsplash images are cropped by their CDN; others are used as they are. */
export function ogImageUrl(src: string) {
  if (src.startsWith("https://images.unsplash.com/")) return `${src}?w=1200&h=630&fit=crop&q=75&auto=format`;
  return src.startsWith("http") ? src : `${site.url}${src}`;
}
