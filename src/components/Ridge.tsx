"use client";

import { useId, useMemo } from "react";
import { formatTime } from "@/lib/format";

const FLAT = new Array<number>(200).fill(0.12);

function smooth(values: number[], radius: number): number[] {
  return values.map((_, i) => {
    const part = values.slice(Math.max(0, i - radius), i + radius + 1);
    return part.reduce((a, b) => a + b, 0) / part.length;
  });
}

function outline(values: number[], low: number, high: number): string {
  const points = values.map(
    (v, i) => `${((i / (values.length - 1)) * 1000).toFixed(1)} ${(100 - low - v * (high - low)).toFixed(1)}`,
  );
  return `M0 100L${points.join("L")}L1000 100Z`;
}

/** The loudness of a song drawn as a desert skyline. The played part is lit. */
export function Ridge({
  peaks,
  played = 0,
  far = false,
  className = "",
}: {
  peaks: number[] | null;
  /** From 0 to 1. */
  played?: number;
  /** Adds a second, softer range behind the first. */
  far?: boolean;
  className?: string;
}) {
  const clip = useId();
  const { near, back } = useMemo(() => {
    const shape = peaks ?? FLAT;
    return {
      near: outline(smooth(shape, 1), 6, far ? 74 : 96),
      back: outline(smooth(shape, 9), 18, 100),
    };
  }, [peaks, far]);

  return (
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden className={className}>
      <clipPath id={clip}>
        <rect width={played * 1000} height="100" />
      </clipPath>
      {far && <path d={back} className="fill-ridge opacity-55" />}
      <path d={near} className={far ? "fill-mesa" : "fill-ridge"} />
      <path d={near} clipPath={`url(#${clip})`} className="fill-bloom" />
    </svg>
  );
}

/** An invisible slider to lay over a Ridge, so that it can be dragged and used by keyboard. */
export function SeekOverlay({
  time,
  duration,
  onSeek,
}: {
  time: number;
  duration: number;
  onSeek: (seconds: number) => void;
}) {
  return (
    <input
      type="range"
      min={0}
      max={duration || 1}
      step={1}
      value={Math.min(time, duration || 0)}
      disabled={!duration}
      onChange={(e) => onSeek(Number(e.target.value))}
      aria-label="Position in song"
      aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
      className="absolute inset-0 h-full w-full cursor-pointer rounded opacity-0 disabled:cursor-default"
    />
  );
}

/** Seeking works without sight of the hidden slider, so the wrapper shows its focus. */
export const seekFocus =
  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-marigold";
