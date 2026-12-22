"use client";

import { Heart, LoaderCircle, Pause, Play } from "lucide-react";
import type { ComponentProps } from "react";
import { library, useLibrary } from "@/lib/library/store";
import { usePlayer } from "@/lib/player/PlayerContext";
import type { Track } from "@/lib/providers/types";

export function IconButton({
  label,
  on,
  className = "",
  ...props
}: { label: string; on?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      title={label}
      className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-ridge/60 disabled:opacity-40 ${
        on ? "text-bloom" : "text-sage hover:text-dune"
      } ${className}`}
      {...props}
    />
  );
}

export function LikeButton({ track, className }: { track: Track; className?: string }) {
  const liked = useLibrary().likes.some((t) => t.id === track.id);
  return (
    <IconButton
      label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
      on={liked}
      className={className}
      onClick={() => library.toggleLike(track)}
    >
      <Heart size={18} fill={liked ? "currentColor" : "none"} />
    </IconButton>
  );
}

export function PlayPauseButton({ large = false }: { large?: boolean }) {
  const p = usePlayer();
  const size = large ? 28 : 20;
  return (
    <button
      type="button"
      onClick={p.toggle}
      disabled={!p.current}
      aria-label={p.playing ? "Pause" : "Play"}
      className={`grid shrink-0 place-items-center rounded-full bg-dune text-night transition-transform active:scale-95 disabled:opacity-40 ${
        large ? "size-16" : "size-11"
      }`}
    >
      {p.loading ? (
        <LoaderCircle size={size} className="animate-spin" />
      ) : p.playing ? (
        <Pause size={size} fill="currentColor" />
      ) : (
        <Play size={size} fill="currentColor" className="translate-x-px" />
      )}
    </button>
  );
}
