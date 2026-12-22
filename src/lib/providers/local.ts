import { del, get, keys, set } from "idb-keyval";
import type { MusicProvider, Track } from "./types";

const PREFIX = "sonora:track:";

type Stored = { meta: Track; file: Blob };

function readDuration(file: Blob): Promise<number | undefined> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const done = (value?: number) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => done(), 4000);
    audio.preload = "metadata";
    audio.onloadedmetadata = () =>
      done(Number.isFinite(audio.duration) ? audio.duration : undefined);
    audio.onerror = () => done();
    audio.src = url;
  });
}

export async function addFiles(files: File[]): Promise<Track[]> {
  const added: Track[] = [];
  for (const file of files) {
    if (!file.type.startsWith("audio/")) continue;
    // "Artist - Title.mp3" is a common way to name files.
    const name = file.name.replace(/\.[^/.]+$/, "");
    const [, artist, title] = name.match(/^(.+?) - (.+)$/) ?? [];
    const meta: Track = {
      id: crypto.randomUUID(),
      title: title ?? name,
      artist: artist ?? "Unknown artist",
      durationSec: await readDuration(file),
      source: "local",
    };
    await set(PREFIX + meta.id, { meta, file } satisfies Stored);
    added.push(meta);
  }
  return added;
}

export async function listTracks(): Promise<Track[]> {
  const ids = (await keys()).filter(
    (k): k is string => typeof k === "string" && k.startsWith(PREFIX),
  );
  const stored = await Promise.all(ids.map((k) => get<Stored>(k)));
  return stored
    .flatMap((s) => (s ? [s.meta] : []))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function removeTrack(id: string): Promise<void> {
  await del(PREFIX + id);
}

export async function getFile(id: string): Promise<Blob | undefined> {
  return (await get<Stored>(PREFIX + id))?.file;
}

export const localProvider: MusicProvider = {
  async resolveStreamUrl(track) {
    const file = await getFile(track.id);
    if (!file) throw new Error("This file is no longer on this device.");
    return URL.createObjectURL(file);
  },
};
