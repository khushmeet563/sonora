"use client";

import { Play, Shuffle } from "lucide-react";
import { primaryButton, quietButton } from "./styles";
import { usePlayer } from "@/lib/player/PlayerContext";
import type { Track } from "@/lib/providers/types";

/** Play and shuffle for a whole list. */
export function PlayActions({ tracks }: { tracks: Track[] }) {
  const p = usePlayer();
  const none = tracks.length === 0;
  return (
    <>
      <button type="button" disabled={none} className={primaryButton} onClick={() => p.playQueue(tracks)}>
        <Play size={18} fill="currentColor" />
        Play
      </button>
      <button
        type="button"
        disabled={none}
        className={quietButton}
        onClick={() => {
          // Pick a random start, then let the player shuffle what follows.
          p.playQueue(tracks, Math.floor(Math.random() * tracks.length));
          if (!p.shuffle) p.toggleShuffle();
        }}
      >
        <Shuffle size={18} />
        Shuffle
      </button>
    </>
  );
}
