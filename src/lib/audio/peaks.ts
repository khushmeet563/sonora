"use client";

import { useEffect, useState } from "react";
import { getFile } from "@/lib/providers/local";
import type { Track } from "@/lib/providers/types";

const POINTS = 200;
const MAX_DECODE_BYTES = 40 * 1024 * 1024;
const cache = new Map<string, Promise<number[] | null>>();

/** Averages loudness into POINTS values from 0 to 1, stretched so that quiet parts dip. */
function toPeaks(length: number, valueAt: (i: number) => number): number[] {
  const size = length / POINTS;
  const step = Math.max(1, Math.floor(size / 400));
  const out: number[] = [];
  for (let p = 0; p < POINTS; p++) {
    let sum = 0;
    let n = 0;
    for (let i = Math.floor(p * size); i < Math.floor((p + 1) * size); i += step) {
      sum += Math.abs(valueAt(i));
      n++;
    }
    out.push(n ? sum / n : 0);
  }
  const max = Math.max(...out, 1e-6);
  return out.map((v) => (v / max) ** 1.5);
}

async function load(track: Track): Promise<number[] | null> {
  if (track.source === "local") {
    const file = await getFile(track.id);
    if (!file || file.size > MAX_DECODE_BYTES) return null;
    const context = new OfflineAudioContext(1, 1, 22050);
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    const samples = audio.getChannelData(0);
    return toPeaks(samples.length, (i) => samples[i] ?? 0);
  }
  if (!track.waveformUrl) return null;
  const res = await fetch(track.waveformUrl);
  if (!res.ok) return null;
  const { data } = (await res.json()) as { data: number[] };
  return toPeaks(data.length, (i) => data[i] ?? 0);
}

/** The shape of a song, or null while it loads or when it has none. */
export function usePeaks(track: Track | null): number[] | null {
  const [result, setResult] = useState<{ id: string; peaks: number[] | null } | null>(null);

  useEffect(() => {
    if (!track) return;
    let request = cache.get(track.id);
    if (!request) {
      request = load(track).catch(() => null);
      cache.set(track.id, request);
    }
    let active = true;
    void request.then((peaks) => active && setResult({ id: track.id, peaks }));
    return () => {
      active = false;
    };
  }, [track]);

  return result && result.id === track?.id ? result.peaks : null;
}
