import type { Post } from "./types";

/** Estimated reading time in minutes, at about 200 words a minute. */
export function readingMinutes(post: Pick<Post, "body">): number {
  const words = post.body
    .flatMap((b) => ("items" in b ? b.items : [b.text]))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
