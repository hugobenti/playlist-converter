import { toMatchView } from "@/features/playlist/logic/matchView";
import { matchTrack } from "@/features/playlist/server/matchTrack";

import { trackMatch } from "./TrackMatch.style";
import type { ITrackMatchProps } from "./TrackMatch.type";

export async function TrackMatch({ title, artists, durationMs }: ITrackMatchProps) {
  const match = await matchTrack(title, artists, durationMs);
  const view = toMatchView(match);

  if (view.kind === "message") return <span className={trackMatch.message}>{view.text}</span>;
  return (
    <a
      href={view.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={view.label}
      className={trackMatch.link}
    >
      {view.text}
    </a>
  );
}
