import type { MetadataRoute } from "next";

import { site } from "@/content/site";

// Every public route.
const PUBLIC_PATHS = ["/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${site.url}${path}` }));
}
