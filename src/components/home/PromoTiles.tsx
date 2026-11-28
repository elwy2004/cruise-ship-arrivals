"use client";

import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import type { Home } from "@/cms/types";
import { Photo } from "@/components/ui/Photo";

/** A strip of quick links under the hero, each with a photo thumbnail (edited in Homepage › Promo tiles). */
export function PromoTiles({ tiles }: { tiles: Home["promo"] }) {
  if (!tiles.length) return null;
  return (
    <ul className={`grid gap-4 ${tiles.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {tiles.map((tile) => (
        <li key={`${tile.href}-${tile.title}`}>
          <Link href={tile.href} className="group flex h-full items-center gap-4 bg-navy p-3 pr-5 text-ivory transition-colors hover:bg-navy-soft">
            <span className="relative block h-20 w-24 shrink-0 overflow-hidden bg-navy-deep">
              {tile.photo && <Photo photo={tile.photo} sizes="96px" className="photo-zoom" decorative />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[1.15rem] font-bold leading-tight text-white">{tile.title}</span>
              {tile.text && <span className="mt-1 block text-[0.88rem] leading-snug text-ivory/75">{tile.text}</span>}
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-champagne transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
