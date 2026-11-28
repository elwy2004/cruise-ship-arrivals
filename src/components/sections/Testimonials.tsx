import { Star } from "lucide-react";
import type { Testimonial } from "@/cms/types";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Published guest testimonials. Renders nothing while there are none. */
export function Testimonials({ eyebrow, title, items }: { eyebrow: string; title: string; items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="testimonials-title" className="py-20 md:py-28">
      <div className="container-page">
        <SectionHeading id="testimonials-title" eyebrow={eyebrow} title={title} />
        <ul className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <figure className="flex h-full flex-col bg-white p-7 shadow-soft">
                {item.rating && (
                  <p className="flex gap-0.5 text-signal" aria-label={`${item.rating} / 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < item.rating! ? "fill-current" : "opacity-30"}`} aria-hidden="true" />
                    ))}
                  </p>
                )}
                <blockquote className="mt-4 flex-1 text-[1.05rem] text-charcoal/90">“{item.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {item.photo && (
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-navy">
                      <Photo photo={item.photo} sizes="48px" />
                    </span>
                  )}
                  <span>
                    <span className="block font-semibold text-navy">{item.name}</span>
                    {item.origin && <span className="block text-[0.9rem] text-slate">{item.origin}</span>}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
