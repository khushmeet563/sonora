"use client";

import {
  ChevronUp,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CSSProperties } from "react";
import { IconButton, LikeButton, PlayPauseButton } from "./buttons";
import { TrackCover } from "./Cover";
import { Ridge, seekFocus, SeekOverlay } from "./Ridge";
import { usePeaks } from "@/lib/audio/peaks";
import { formatTime } from "@/lib/format";
import { usePlayer, useProgress } from "@/lib/player/PlayerContext";

export function ShuffleButton() {
  const p = usePlayer();
  return (
    <IconButton label="Shuffle" on={p.shuffle} onClick={p.toggleShuffle}>
      <Shuffle size={18} />
    </IconButton>
  );
}

export function RepeatButton() {
  const p = usePlayer();
  const Icon = p.repeat === "one" ? Repeat1 : Repeat;
  const label = { off: "Repeat", all: "Repeat: whole queue", one: "Repeat: this song" }[p.repeat];
  return (
    <IconButton label={label} on={p.repeat !== "off"} onClick={p.cycleRepeat}>
      <Icon size={18} />
    </IconButton>
  );
}

export function Volume() {
  const p = usePlayer();
  const level = p.muted ? 0 : p.volume;
  return (
    <div className="flex items-center gap-1">
      <IconButton label={p.muted ? "Unmute" : "Mute"} onClick={p.toggleMute}>
        {level === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </IconButton>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={level}
        onChange={(e) => p.setVolume(Number(e.target.value))}
        aria-label="Volume"
        className="slider w-24"
        style={{ "--fill": `${level * 100}%` } as CSSProperties}
      />
    </div>
  );
}

function SeekRidge() {
  const p = usePlayer();
  const { time, duration } = useProgress();
  const peaks = usePeaks(p.current);
  return (
    <div className="flex w-full items-center gap-3 text-xs tabular-nums text-sage">
      <span className="w-10 text-right">{formatTime(time)}</span>
      <div className={`relative h-7 flex-1 rounded ${seekFocus}`}>
        <Ridge peaks={peaks} played={duration ? time / duration : 0} className="size-full" />
        <SeekOverlay time={time} duration={duration} onSeek={p.seek} />
      </div>
      <span className="w-10">{formatTime(duration || p.current?.durationSec)}</span>
    </div>
  );
}

function MiniProgress() {
  const { time, duration } = useProgress();
  return (
    <div className="absolute inset-x-0 top-0 h-0.5 bg-ridge md:hidden">
      <div className="h-full bg-bloom" style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
    </div>
  );
}

export function PlayerBar({ onExpand }: { onExpand: () => void }) {
  const p = usePlayer();
  const track = p.current;
  if (!track) return null;

  return (
    <section
      aria-label="Player"
      className="relative flex h-16 items-center gap-2 bg-mesa px-3 md:grid md:h-24 md:grid-cols-[1fr_minmax(20rem,2fr)_1fr] md:gap-6 md:px-6"
    >
      <MiniProgress />
      <div className="flex min-w-0 flex-1 items-center gap-1">
        <button
          type="button"
          onClick={onExpand}
          aria-label={`Open player, ${track.title} by ${track.artist}`}
          className="flex min-w-0 items-center gap-3 rounded-lg text-left max-md:flex-1"
        >
          <TrackCover track={track} className="size-11 shrink-0 rounded-full md:size-14" />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{track.title}</span>
            {p.error ? (
              <span className="block truncate text-sm text-marigold">{p.error}</span>
            ) : (
              <span className="block truncate text-sm text-sage">{track.artist}</span>
            )}
          </span>
        </button>
        <LikeButton track={track} className="max-md:hidden" />
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1 md:gap-2">
          <span className="max-md:hidden">
            <ShuffleButton />
          </span>
          <IconButton label="Previous" onClick={p.prev} className="max-md:hidden">
            <SkipBack size={20} fill="currentColor" />
          </IconButton>
          <PlayPauseButton />
          <IconButton label="Next" onClick={p.next}>
            <SkipForward size={20} fill="currentColor" />
          </IconButton>
          <span className="max-md:hidden">
            <RepeatButton />
          </span>
        </div>
        <div className="w-full max-md:hidden">
          <SeekRidge />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 max-md:hidden">
        <span className="max-lg:hidden">
          <Volume />
        </span>
        <IconButton label="Open player and queue" onClick={onExpand}>
          <ChevronUp size={20} />
        </IconButton>
      </div>
      {p.error && (
        <p role="alert" className="sr-only">
          {p.error}
        </p>
      )}
    </section>
  );
}
