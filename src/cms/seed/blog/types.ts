import type { Locale } from "@/i18n/config";
import type { PhotoKey } from "../images";

/**
 * Article body blocks. Paragraph text may contain internal links written as
 * [label](/path), which render as language-aware links, and **bold**.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "tip"; text: string };

export type PostText = {
  title: string;
  /** Meta description and listing summary (aim for 140–160 characters). */
  description: string;
  body: Block[];
};

export type Post = {
  slug: string;
  /** ISO date. */
  published: string;
  updated?: string;
  heroPhoto: PhotoKey;
  /** Excursion slugs shown as "related excursions" under the article. */
  related: string[];
  text: Record<Locale, PostText>;
};
