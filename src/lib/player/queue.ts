import type { Track } from "@/lib/providers/types";

export type RepeatMode = "off" | "all" | "one";

export type Queue = {
  tracks: Track[];
  index: number;
  /** The order before shuffle was turned on, or null when shuffle is off. */
  original: Track[] | null;
};

export const emptyQueue: Queue = { tracks: [], index: -1, original: null };

function shuffled(tracks: Track[], random: () => number): Track[] {
  const out = [...tracks];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function start(
  tracks: Track[],
  index: number,
  shuffle: boolean,
  random = Math.random,
): Queue {
  if (tracks.length === 0) return emptyQueue;
  const queue: Queue = { tracks, index, original: null };
  return shuffle ? turnShuffleOn(queue, random) : queue;
}

/** The current track stays first; everything else is shuffled behind it. */
export function turnShuffleOn(q: Queue, random = Math.random): Queue {
  const current = q.tracks[q.index];
  if (!current) return { ...q, original: q.tracks };
  const rest = q.tracks.filter((_, i) => i !== q.index);
  return { tracks: [current, ...shuffled(rest, random)], index: 0, original: q.tracks };
}

export function turnShuffleOff(q: Queue): Queue {
  if (!q.original) return q;
  const current = q.tracks[q.index];
  // Compare by object first: the same song can be in the queue twice.
  let index = current ? q.original.indexOf(current) : -1;
  if (index < 0) index = q.original.findIndex((t) => t.id === current?.id);
  return { tracks: q.original, index: Math.max(index, q.original.length ? 0 : -1), original: null };
}

/** The index to play next, or null when the queue is finished. */
export function nextIndex(q: Queue, repeat: RepeatMode): number | null {
  if (q.index + 1 < q.tracks.length) return q.index + 1;
  return repeat === "all" && q.tracks.length > 0 ? 0 : null;
}

function insertAt(tracks: Track[], at: number, added: Track[]): Track[] {
  return [...tracks.slice(0, at), ...added, ...tracks.slice(at)];
}

export function insertNext(q: Queue, added: Track[]): Queue {
  const current = q.tracks[q.index];
  const at = current && q.original ? q.original.indexOf(current) + 1 : 0;
  return {
    tracks: insertAt(q.tracks, q.index + 1, added),
    index: Math.max(q.index, 0),
    original: q.original && insertAt(q.original, at, added),
  };
}

export function append(q: Queue, added: Track[]): Queue {
  return {
    tracks: [...q.tracks, ...added],
    index: Math.max(q.index, 0),
    original: q.original && [...q.original, ...added],
  };
}

/** Removes one upcoming or past track. The current track cannot be removed. */
export function removeAt(q: Queue, at: number): Queue {
  const removed = q.tracks[at];
  if (!removed || at === q.index) return q;
  const original = q.original && [...q.original];
  if (original) {
    const i = original.indexOf(removed);
    if (i >= 0) original.splice(i, 1);
  }
  return {
    tracks: q.tracks.filter((_, i) => i !== at),
    index: at < q.index ? q.index - 1 : q.index,
    original,
  };
}
