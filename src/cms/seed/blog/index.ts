import type { Locale } from "@/i18n/config";
import type { Block, Post, PostText } from "./types";
import { luxorFromSafaga } from "./luxor-from-safaga";
import { alexandriaInOneDay } from "./alexandria-in-one-day";
import { pyramidsFromCruisePort } from "./pyramids-from-cruise-port";
import { nileCruiseOrDahabiya } from "./nile-cruise-or-dahabiya";
import { whatToBring } from "./what-to-bring";

export type { Block, Post, PostText };

/**
 * Blog articles, newest first. To add one, create a file in this folder with
 * the English, Italian and Spanish text, and list it here.
 */
export const posts: Post[] = [luxorFromSafaga, pyramidsFromCruisePort, alexandriaInOneDay, nileCruiseOrDahabiya, whatToBring];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

/** Estimated reading time in minutes, at about 200 words a minute. */
export function readingMinutes(text: PostText): number {
  const words = text.body
    .flatMap((b) => (b.type === "ul" ? b.items : [b.text]))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function postText(post: Post, locale: Locale): PostText {
  return post.text[locale];
}
