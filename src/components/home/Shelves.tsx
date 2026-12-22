import Link from "next/link";
import { Cover } from "@/components/Cover";
import { countSongs } from "@/lib/format";
import type { Collection, Tag } from "@/lib/providers/types";

export function MoodShelf({ moods }: { moods: Tag[] }) {
  return (
    <section aria-labelledby="moods">
      <h2 id="moods" className="horizon mb-4 text-2xl">
        Pick a mood
      </h2>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {moods.map((mood) => (
          <li key={mood.id}>
            <Link
              href={`/discover?mood=${mood.id}`}
              className="flex h-16 items-center gap-4 overflow-hidden rounded-xl bg-mesa pr-4 font-semibold transition-colors hover:bg-ridge"
            >
              <Cover src={mood.artworkUrl} seed={mood.id} className="h-full" />
              <span className="truncate">{mood.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CollectionShelf({ collections }: { collections: Collection[] }) {
  return (
    <section aria-labelledby="collections">
      <h2 id="collections" className="horizon mb-4 text-2xl">
        Collections
      </h2>
      <ul className="shelf gap-5">
        {collections.map((c) => (
          <li key={c.id} className="w-40 shrink-0 snap-start md:w-48">
            <Link href={`/collection/${c.id}`} className="block rounded-xl">
              <Cover src={c.artworkUrl} seed={c.id} className="w-full rounded-xl" />
              <span className="mt-3 block truncate font-semibold">{c.name}</span>
              <span className="block text-sm text-sage">{countSongs(c.trackCount)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
