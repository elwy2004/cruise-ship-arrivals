"use client";

import Link from "@/components/ui/Link";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Home } from "@/cms/types";
import { useDictionary } from "@/i18n/LocaleProvider";
import { Photo } from "@/components/ui/Photo";

/** Full-width destination slider with a large, widely spaced place name (edited in Homepage › Destination slider). */
export function DestinationSlider({ eyebrow, slides }: Home["destinations"]) {
  const t = useDictionary();
  const [index, setIndex] = useState(0);
  if (!slides.length) return null;
  const slide = slides[Math.min(index, slides.length - 1)];
  const text = slide;
  const go = (step: number) => setIndex((i) => (i + step + slides.length) % slides.length);

  return (
    <section aria-roledescription="carousel" aria-labelledby="destinations-title" className="on-dark relative isolate overflow-hidden bg-navy-deep">
      <div className="absolute inset-0 -z-10">
        {slides.map((s, i) => (
          <div key={`${s.photo}-${i}`} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== index}>
            <Photo photo={s.photo} sizes="100vw" decorative={i !== index} />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-navy-deep/65 via-navy-deep/45 to-navy-deep/65" />
      </div>
      <div className="container-page flex min-h-[min(80svh,42rem)] flex-col items-center justify-center py-20 text-center">
        <p id="destinations-title" className="eyebrow">{eyebrow}</p>
        <div aria-live="polite" aria-atomic="true">
          <p className="sr-only">{t.home.slide(index + 1, slides.length)}</p>
          <h2 className="mt-6 text-[3.2rem] font-light uppercase leading-none tracking-[0.18em] text-white sm:text-[5rem] lg:text-[7rem]">
            {text.name}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-ivory/90 sm:text-xl">{text.text}</p>
        </div>
        <Link href={slide.href} className="btn btn-primary mt-9">
          {t.home.explore} {text.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <div className="mt-10 flex items-center gap-5">
          <button type="button" onClick={() => go(-1)} aria-label={t.home.previous} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-ivory/50 text-white hover:bg-white/10">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex gap-2" aria-hidden="true">
            {slides.map((s, i) => (
              <span key={`${s.photo}-${i}`} className={`h-1 rounded-full transition-all ${i === index ? "w-8 bg-signal" : "w-4 bg-ivory/40"}`} />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label={t.home.next} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-ivory/50 text-white hover:bg-white/10">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
