import { z } from "zod";

/**
 * The parts of YouTube Music's search response this app reads (verified 2026-12-05). Loose objects,
 * so fields YouTube adds don't fail validation. Optional where a row or section legitimately lacks
 * them (continuations, empty results).
 */
const runsSchema = z.looseObject({
  runs: z.array(z.looseObject({ text: z.string() })).optional(),
});

const itemSchema = z.looseObject({
  musicResponsiveListItemRenderer: z
    .looseObject({
      flexColumns: z.array(
        z.looseObject({
          musicResponsiveListItemFlexColumnRenderer: z.looseObject({ text: runsSchema }),
        }),
      ),
      playlistItemData: z.looseObject({ videoId: z.string() }).optional(),
    })
    .optional(),
});

const sectionSchema = z.looseObject({
  musicShelfRenderer: z.looseObject({ contents: z.array(itemSchema) }).optional(),
});

export const searchResponseSchema = z.looseObject({
  contents: z.looseObject({
    tabbedSearchResultsRenderer: z.looseObject({
      tabs: z.array(
        z.looseObject({
          tabRenderer: z.looseObject({
            content: z
              .looseObject({
                sectionListRenderer: z.looseObject({ contents: z.array(sectionSchema) }),
              })
              .optional(),
          }),
        }),
      ),
    }),
  }),
});
