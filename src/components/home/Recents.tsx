"use client";

import { TrackCover } from "@/components/Cover";
import { useLibrary } from "@/lib/library/store";
import { usePlayer } from "@/lib/player/PlayerContext";

export function Recents() {
  const { recents } = useLibrary();
  const p = usePlayer();
  if (recents.length === 0) return null;

  return (
    <section aria-labelledby="recents">
      <h2 id="recents" className="horizon mb-4 text-2xl">
        Play it again
      </h2>
      <ul className="shelf gap-4">
        {recents.slice(0, 12).map((track, i) => (
          <li key={track.id} className="w-32 shrink-0 snap-start md:w-36">
            <button
              type="button"
              onClick={() => (p.current?.id === track.id ? p.toggle() : p.playQueue(recents, i))}
              aria-label={`Play ${track.title} by ${track.artist}`}
              className="w-full rounded-lg text-center"
            >
              <TrackCover track={track} className="w-full rounded-full" />
              <span className="mt-3 block truncate font-semibold">{track.title}</span>
              <span className="block truncate text-sm text-sage">{track.artist}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
