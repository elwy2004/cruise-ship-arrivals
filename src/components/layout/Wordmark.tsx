"use client";

import { usePhoto, useSite } from "@/components/site/SiteProvider";

/**
 * The site logo from Site settings. The light version is used on dark
 * backgrounds (header and footer).
 */
export function Wordmark({
  tone = "dark",
  size = "header",
  className = "",
}: {
  tone?: "dark" | "light";
  size?: "header" | "footer";
  className?: string;
}) {
  const { settings } = useSite();
  const logo = usePhoto(tone === "light" ? settings.logoLight : settings.logo) ?? fallbackLogo(tone);
  return (
    // Logos are small, fixed-size files; next/image's custom loader is meant for photos.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logo.src}
      alt={settings.siteName}
      width={logo.width ?? 640}
      height={logo.height ?? 406}
      className={`w-auto ${size === "footer" ? "h-28" : "h-16"} ${className}`}
    />
  );
}

function fallbackLogo(tone: "dark" | "light") {
  return { src: tone === "light" ? "/logo-light.png" : "/logo.png", width: 640, height: 406 };
}
