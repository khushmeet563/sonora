"use client";

import { Ellipsis, Pause, Play } from "lucide-react";
import { IconButton, LikeButton } from "./buttons";
import { TrackCover } from "./Cover";
import { useUi, type RemoveAction } from "./UiProvider";
import { formatTime } from "@/lib/format";
import { usePlayer } from "@/lib/player/PlayerContext";
import type { Track } from "@/lib/providers/types";

export function TrackList({ tracks, remove }: { tracks: Track[]; remove?: RemoveAction }) {
  const p = usePlayer();
  const { openMenu } = useUi();

  return (
    <ul className="-mx-2">
      {tracks.map((track, i) => {
        const active = p.current?.id === track.id;
        const playing = active && p.playing;
        return (
          <li
            key={track.id}
            className={`group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-mesa ${
              active ? "bg-mesa" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => (active ? p.toggle() : p.playQueue(tracks, i))}
              aria-label={`${playing ? "Pause" : "Play"} ${track.title} by ${track.artist}`}
              className="flex min-w-0 flex-1 items-center gap-4 rounded-lg text-left"
            >
              <span className="relative size-12 shrink-0 overflow-hidden rounded-md">
                <TrackCover track={track} className="size-full" />
                <span
                  className={`absolute inset-0 grid place-items-center bg-night/60 transition-opacity group-hover:opacity-100 ${
                    active ? "" : "opacity-0"
                  }`}
                >
                  {playing ? (
                    <Pause size={18} fill="currentColor" />
                  ) : (
                    <Play size={18} fill="currentColor" />
                  )}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-semibold ${active ? "text-bloom" : ""}`}>
                  {track.title}
                </span>
                <span className="block truncate text-sm text-sage">{track.artist}</span>
              </span>
              {track.tags && (
                <span className="hidden w-64 shrink-0 truncate text-sm text-sage xl:block">
                  {track.tags.slice(0, 2).join(", ")}
                </span>
              )}
            </button>
            <LikeButton track={track} className="max-sm:hidden" />
            <span className="w-11 text-right text-sm tabular-nums text-sage max-sm:hidden">
              {track.durationSec ? formatTime(track.durationSec) : ""}
            </span>
            <IconButton
              label={`Options for ${track.title}`}
              aria-haspopup="menu"
              onClick={(e) => openMenu({ track, anchor: e.currentTarget, remove })}
            >
              <Ellipsis size={18} />
            </IconButton>
          </li>
        );
      })}
    </ul>
  );
}
