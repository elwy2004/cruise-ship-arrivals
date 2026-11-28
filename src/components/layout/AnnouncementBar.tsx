"use client";

import Link from "@/components/ui/Link";
import { useSite } from "@/components/site/SiteProvider";

/** Optional site-wide announcement from Site settings. */
export function AnnouncementBar() {
  const { announcement } = useSite().settings;
  if (!announcement.enabled) return null;
  return (
    <div className="bg-signal text-center text-[0.92rem] font-semibold text-white">
      <p className="container-page py-2">
        {announcement.href ? (
          <Link href={announcement.href} className="underline decoration-white/50 underline-offset-4 hover:decoration-white">
            {announcement.text}
          </Link>
        ) : (
          announcement.text
        )}
      </p>
    </div>
  );
}
