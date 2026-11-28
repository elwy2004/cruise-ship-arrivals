"use client";

import type { PhotoKey } from "@/cms/types";
import { useSite } from "@/components/site/SiteProvider";
import { Photo } from "./Photo";

/**
 * A row of guest photographs from past excursions, each captioned with the
 * place it was taken. Three columns when the count divides by three, else two.
 */
export function GuestPhotos({ items, sizes }: { items: PhotoKey[]; sizes: string }) {
  const { media } = useSite();
  const cols = items.length % 3 === 0 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return (
    <ul className={`grid grid-cols-2 gap-3 ${cols}`}>
      {items.map((key) => (
        <li key={key}>
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden bg-navy">
              <Photo photo={key} sizes={sizes} />
            </div>
            <figcaption className="mt-2 text-[0.85rem] text-slate">{media[key]?.location}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
