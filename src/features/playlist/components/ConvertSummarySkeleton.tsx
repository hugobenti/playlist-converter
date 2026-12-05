import { playlist } from "@/content/playlist";

import { convertSummary } from "./ConvertSummary.style";

export function ConvertSummarySkeleton() {
  return (
    <section aria-busy="true" className={convertSummary.base}>
      <p role="status" className={convertSummary.heading}>
        {playlist.convert.finding}
      </p>
      <div className={convertSummary.skeletonBar} />
    </section>
  );
}
