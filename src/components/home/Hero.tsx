"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { primaryButton, quietButton } from "@/components/styles";
import { Cover } from "@/components/Cover";
import { Ridge } from "@/components/Ridge";
import { usePeaks } from "@/lib/audio/peaks";
import { countSongs } from "@/lib/format";
import { useGlow } from "@/lib/glow";
import { usePlayer, useProgress } from "@/lib/player/PlayerContext";
import type { Collection, Track } from "@/lib/providers/types";

export function Hero({ collection, tracks }: { collection: Collection; tracks: Track[] }) {
  const p = usePlayer();
  const { time, duration } = useProgress();
  const inCollection = tracks.find((t) => t.id === p.current?.id);
  const track = inCollection ?? tracks[0]!;
  const active = track.id === p.current?.id;
  const peaks = usePeaks(track);
  const glow = useGlow(track.artworkUrl);

  return (
    <section
      aria-label={collection.name}
      className="relative isolate flex min-h-[34rem] flex-col justify-start overflow-hidden transition-[background] duration-1000 md:min-h-[min(70vh,38rem)]"
      style={
        {
          "--glow": glow ?? "#b8456c",
          background:
            "linear-gradient(to bottom, var(--color-night), color-mix(in oklab, var(--glow) 62%, var(--color-night)))",
        } as CSSProperties
      }
    >
      <Cover
        key={track.id}
        src={track.artworkLargeUrl}
        seed={track.id}
        eager
        className="sunrise absolute bottom-12 right-[7%] -z-10 size-[min(17rem,66vw)] rounded-full md:bottom-14 md:size-[min(27rem,42vw)]"
      />
      <Ridge
        peaks={peaks}
        played={active && duration ? time / duration : 0}
        far
        className="absolute inset-x-0 bottom-0 -z-10 h-36 w-full md:h-48"
      />
      {/* The hills meet the page, so the hero has no hard edge. */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-14 bg-linear-to-t from-night to-transparent" />

      <div className="page w-full pt-9 md:pt-16">
        <div className="md:max-w-[52%]">
          <h1 className="horizon line-clamp-3 text-balance pb-1 text-4xl md:text-6xl">{track.title}</h1>
          <p className="mt-3 text-lg md:text-xl">
            {track.artist}, from {collection.name}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              className={primaryButton}
              onClick={() => (active ? p.toggle() : p.playQueue(tracks, tracks.indexOf(track)))}
            >
              {active && p.playing ? (
                <Pause size={18} fill="currentColor" />
              ) : (
                <Play size={18} fill="currentColor" />
              )}
              {active && p.playing ? "Pause" : "Play"}
            </button>
            <Link href={`/collection/${collection.id}`} className={quietButton}>
              See all {countSongs(collection.trackCount)}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
