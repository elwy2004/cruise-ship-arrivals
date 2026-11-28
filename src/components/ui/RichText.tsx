import { Fragment } from "react";
import Link from "@/components/ui/Link";

/**
 * Renders a line of text with [label](href) links and **bold**, using React
 * elements only (never raw HTML). Site paths keep the visitor's language;
 * https, mailto and tel links are allowed; anything else renders as text.
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
        if (link) {
          const [, label, href] = link;
          const cls = "font-semibold text-teal-deep underline underline-offset-4 hover:text-navy";
          if (/^\/(?!\/)/.test(href) || href.startsWith("#")) {
            return <Link key={i} href={href} className={cls}>{label}</Link>;
          }
          if (/^https:\/\//.test(href)) {
            return <a key={i} href={href} className={cls} target="_blank" rel="noopener noreferrer">{label}</a>;
          }
          if (/^(mailto|tel):/.test(href)) return <a key={i} href={href} className={cls}>{label}</a>;
          return <Fragment key={i}>{label}</Fragment>;
        }
        const bold = /^\*\*([^*]+)\*\*$/.exec(part);
        if (bold) return <strong key={i} className="font-semibold text-navy">{bold[1]}</strong>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
