import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/** Lets phones show the site as "CSA" when it is added to the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    start_url: "/",
    display: "browser",
    background_color: "#f7f4ee",
    theme_color: "#102b3f",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
