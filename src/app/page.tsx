import { Suspense } from "react";

import { homeMetadata } from "@/content/metadata";
import { HomeScreen } from "@/features/home/components/HomeScreen";
import { PlaylistForm } from "@/features/spotify/components/PlaylistForm";
import { PlaylistLookup } from "@/features/spotify/components/PlaylistLookup";

export const metadata = homeMetadata;

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <HomeScreen>
      <Suspense fallback={<PlaylistForm />}>
        <PlaylistLookup searchParams={searchParams} />
      </Suspense>
    </HomeScreen>
  );
}
