"use client";

import { ChevronDown, ListMusic, SkipBack, SkipForward, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { IconButton, LikeButton, PlayPauseButton } from "./buttons";
import { quietButton } from "./styles";
import { Cover, TrackCover } from "./Cover";
import { RepeatButton, ShuffleButton, Volume } from "./PlayerBar";
import { Ridge, seekFocus, SeekOverlay } from "./Ridge";
import { useUi } from "./UiProvider";
import { usePeaks } from "@/lib/audio/peaks";
import { formatTime } from "@/lib/format";
import { useGlow } from "@/lib/glow";
import { usePlayer, useProgress } from "@/lib/player/PlayerContext";
import type { Track } from "@/lib/providers/types";

/** The cover is the sun: it rises, crosses the sky and sets as the song plays. */
function Sky({ track }: { track: Track }) {
  const p = usePlayer();
  const { time, duration } = useProgress();
  const peaks = usePeaks(track);
  const played = duration ? Math.min(time / duration, 1) : 0;
  const height = Math.sin(Math.PI * (0.12 + played * 0.76)) * 22;

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden [--sun:min(44vh,62vw,26rem)]">
      <div
        className="absolute transition-[left,bottom] duration-500 ease-linear"
        style={{
          left: `calc(var(--sun) * -0.1 + (100% - var(--sun) * 0.8) * ${played.toFixed(4)})`,
          bottom: `${(12 + height).toFixed(2)}%`,
        }}
      >
        <Cover
          key={track.id}
          src={track.artworkLargeUrl ?? track.artworkUrl}
          seed={track.id}
          eager
          className="sunrise size-(--sun) rounded-full"
        />
      </div>
      <div className={`absolute inset-x-0 bottom-0 h-[34%] ${seekFocus}`}>
        <Ridge peaks={peaks} played={played} far className="size-full" />
        <SeekOverlay time={time} duration={duration} onSeek={p.seek} />
      </div>
    </div>
  );
}

function Times({ track }: { track: Track }) {
  const { time, duration } = useProgress();
  return (
    <div className="flex justify-between text-sm tabular-nums text-sage">
      <span>{formatTime(time)}</span>
      <span>{formatTime(duration || track.durationSec)}</span>
    </div>
  );
}

function QueueList() {
  const p = usePlayer();
  const upcoming = p.queue.slice(p.index + 1);
  if (upcoming.length === 0) {
    return (
      <p className="px-6 text-sage">
        Nothing is up next. Use a song&apos;s menu to add it to the queue.
      </p>
    );
  }
  return (
    <ul className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
      {upcoming.map((track, i) => {
        const index = p.index + 1 + i;
        return (
          <li key={`${index}-${track.id}`} className="flex items-center rounded-lg hover:bg-ridge/60">
            <button
              type="button"
              onClick={() => p.jumpTo(index)}
              aria-label={`Play ${track.title} by ${track.artist}`}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 text-left"
            >
              <TrackCover track={track} className="size-10 shrink-0 rounded" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{track.title}</span>
                <span className="block truncate text-sm text-sage">{track.artist}</span>
              </span>
            </button>
            <IconButton
              label={`Remove ${track.title} from queue`}
              onClick={() => p.removeFromQueue(index)}
            >
              <X size={16} />
            </IconButton>
          </li>
        );
      })}
    </ul>
  );
}

export function NowPlaying({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = usePlayer();
  const { playSimilar } = useUi();
  const ref = useRef<HTMLDialogElement>(null);
  const [queueOpen, setQueueOpen] = useState(false);
  const track = p.current;
  const glow = useGlow(open ? track?.artworkUrl : undefined);

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label="Now playing"
      className="now-playing m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-night text-dune"
    >
      {open && track && (
        <div className="flex h-full">
          <div
            className="flex min-w-0 flex-1 flex-col transition-[background] duration-1000"
            style={
              {
                "--glow": glow ?? "#b8456c",
                background:
                  "linear-gradient(to bottom, var(--color-night), color-mix(in oklab, var(--glow) 62%, var(--color-night)) 78%)",
              } as CSSProperties
            }
          >
            <div className="flex items-center justify-between px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] md:px-8">
              <IconButton label="Close player" onClick={() => ref.current?.close()} className="text-dune">
                <ChevronDown size={24} />
              </IconButton>
              <IconButton
                label={queueOpen ? "Hide queue" : "Show queue"}
                on={queueOpen}
                onClick={() => setQueueOpen(!queueOpen)}
              >
                <ListMusic size={20} />
              </IconButton>
            </div>
            {queueOpen && (
              <div className="flex min-h-0 flex-1 flex-col bg-mesa pt-5 md:hidden">
                <h2 className="horizon mb-4 px-6 text-xl">Up next</h2>
                <QueueList />
              </div>
            )}
            <div className={`flex min-h-0 flex-1 flex-col ${queueOpen ? "max-md:hidden" : ""}`}>
              <Sky track={track} />
            </div>
            <div className="bg-mesa px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 md:px-10 md:pb-8">
              <Times track={track} />
              <div className="mt-3 flex flex-col gap-5 md:mt-4 xl:flex-row xl:items-center xl:justify-between xl:gap-10">
                <div className="flex min-w-0 items-center justify-between gap-3 xl:flex-1 xl:justify-start">
                  <div className="min-w-0">
                    <h1 className="horizon line-clamp-2 py-1 text-2xl md:text-4xl">{track.title}</h1>
                    <p className="truncate text-lg text-sage">{track.artist}</p>
                  </div>
                  <LikeButton track={track} />
                </div>
                <div className="flex items-center justify-between md:justify-center md:gap-3">
                  <ShuffleButton />
                  <IconButton label="Previous" onClick={p.prev} className="size-12 text-dune">
                    <SkipBack size={26} fill="currentColor" />
                  </IconButton>
                  <PlayPauseButton large />
                  <IconButton label="Next" onClick={p.next} className="size-12 text-dune">
                    <SkipForward size={26} fill="currentColor" />
                  </IconButton>
                  <RepeatButton />
                </div>
                <div className="flex flex-1 items-center justify-end gap-4 max-xl:hidden">
                  <Volume />
                  {track.source === "epidemic" && (
                    <button type="button" className={quietButton} onClick={() => void playSimilar(track)}>
                      <Sparkles size={18} />
                      Similar songs
                    </button>
                  )}
                </div>
              </div>
              {p.error && (
                <p role="alert" className="mt-4 text-marigold">
                  {p.error}
                </p>
              )}
            </div>
          </div>
          {queueOpen && (
            <aside className="flex w-96 shrink-0 flex-col border-l border-ridge bg-mesa pt-6 max-md:hidden">
              <h2 className="horizon mb-4 px-6 text-xl">Up next</h2>
              <QueueList />
            </aside>
          )}
        </div>
      )}
    </dialog>
  );
}
