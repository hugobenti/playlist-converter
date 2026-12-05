import "server-only";

import { cache } from "react";

import { findOnYouTubeMusic } from "./youtubeMusicSearch";

/**
 * One search per song per request: every row and the summary that ask for the same song share the
 * same promise. Primitive arguments, because cache() compares arguments by identity.
 */
export const matchTrack = cache((title: string, artists: string, durationMs: number) =>
  findOnYouTubeMusic(title, artists, durationMs),
);
