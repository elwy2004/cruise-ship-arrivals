import { Plus } from "lucide-react";
import type { Faq } from "@/cms/types";

/** Accessible accordion built on native details/summary. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-sand border-y border-sand">
      {faqs.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-display text-[1.45rem] leading-snug text-navy marker:hidden hover:text-teal-deep [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus
              className="h-5 w-5 shrink-0 text-teal-deep transition-transform duration-300 group-open:rotate-45"
              aria-hidden="true"
            />
          </summary>
          <p className="max-w-3xl pb-6 pr-10 text-[1.05rem] text-charcoal/90">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
