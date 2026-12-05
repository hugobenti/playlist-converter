import { env } from "@/env";

import type { ISiteContent } from "./content.type";

export const site: ISiteContent = {
  name: "Playlist Converter",
  description: "Copy a Spotify playlist into a new YouTube Music playlist.",
  url: env.NEXT_PUBLIC_SITE_URL,
  author: "Hugo Bentivegna",
  lang: "en",
  monogram: "P",
};
