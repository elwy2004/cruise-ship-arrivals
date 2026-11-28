"use client";

import Image from "next/image";
import { useState } from "react";
import type { PhotoKey } from "@/cms/types";
import { usePhoto } from "@/components/site/SiteProvider";

type Props = {
  photo: PhotoKey;
  sizes: string;
  className?: string;
  preload?: boolean;
  /** Override alt text when the image is purely decorative in context. */
  decorative?: boolean;
};

/**
 * Fills its positioned parent with a photograph from the media library.
 * If the image is missing or cannot load, a quiet navy panel (with the
 * location name when known) is shown instead of a broken-image icon.
 */
export function Photo({ photo, sizes, className = "", preload, decorative }: Props) {
  const found = usePhoto(photo);
  const [failed, setFailed] = useState(false);
  const p = found ?? { src: "", alt: "", location: "", position: null };

  if (failed || !found) {
    return (
      <div
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : p.alt}
        aria-hidden={decorative || undefined}
        className="absolute inset-0 flex items-end bg-gradient-to-br from-navy-soft via-navy to-navy-deep p-4"
      >
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne/80">{p.location}</span>
      </div>
    );
  }

  return (
    <Image
      src={p.src}
      alt={decorative ? "" : p.alt}
      fill
      sizes={sizes}
      preload={preload}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      style={{ objectPosition: p.position ?? "50% 50%" }}
    />
  );
}
