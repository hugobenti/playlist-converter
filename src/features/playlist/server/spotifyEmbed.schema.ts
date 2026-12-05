import { z } from "zod";

/**
 * The parts of the embed page's __NEXT_DATA__ JSON this app reads (verified 2026-12-05). Loose
 * objects, so fields Spotify adds don't fail validation; only these fields changing does.
 */
const trackSchema = z.looseObject({
  uri: z.string(),
  title: z.string(),
  subtitle: z.string(),
  duration: z.number(),
  entityType: z.string(),
});

const entitySchema = z.looseObject({
  name: z.string(),
  subtitle: z.string(),
  coverArt: z.looseObject({ sources: z.array(z.looseObject({ url: z.string() })) }).nullish(),
  trackList: z.array(trackSchema),
});

export const embedPageSchema = z.looseObject({
  props: z.looseObject({
    pageProps: z.looseObject({
      // Unknown and private playlists answer HTTP 200 with status 404 and no state.
      status: z.number().optional(),
      state: z.looseObject({ data: z.looseObject({ entity: entitySchema }) }).nullish(),
    }),
  }),
});
