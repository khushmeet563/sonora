import { Hero } from "@/components/home/Hero";
import { Recents } from "@/components/home/Recents";
import { CollectionShelf, MoodShelf } from "@/components/home/Shelves";
import { TrackList } from "@/components/TrackList";
import {
  getCollection,
  listCollections,
  listMoods,
  MusicError,
  searchTracks,
} from "@/lib/server/epidemic";

// Rendered per visit so that a build never needs the API key. The data itself is cached.
export const dynamic = "force-dynamic";

/** One failed section must not take the whole page down. */
async function optional<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (e) {
    if (e instanceof MusicError) return null;
    throw e;
  }
}

export default async function HomePage() {
  // The first request throws on purpose: if it fails, the error page explains why.
  const collections = await listCollections();
  const [featured, moods, fresh] = await Promise.all([
    collections[0] ? optional(getCollection(collections[0].id)) : null,
    optional(listMoods()),
    optional(searchTracks({ sort: "date", limit: 10 })),
  ]);

  return (
    <>
      {featured && featured.tracks.length > 0 && <Hero collection={featured} tracks={featured.tracks} />}
      <div className="page space-y-14 pb-16 pt-10">
        <Recents />
        {moods && <MoodShelf moods={moods} />}
        <CollectionShelf collections={collections.slice(1)} />
        {fresh && (
          <section aria-labelledby="fresh">
            <h2 id="fresh" className="horizon mb-4 text-2xl">
              Just released
            </h2>
            <TrackList tracks={fresh.tracks} />
          </section>
        )}
      </div>
    </>
  );
}
