import { getJson } from "@/lib/api";
import type { MusicProvider } from "./types";

const PREFIX = "sonora:epidemic-stream:";
const EXPIRY_MARGIN_MS = 10 * 60 * 1000;

type Stream = { url: string; expires: string };

const isFresh = (s: Stream) => Date.parse(s.expires) - EXPIRY_MARGIN_MS > Date.now();

// Every stream request costs credits, but its URL works for 24 hours, so reuse it.
function readCached(id: string): string | null {
  try {
    const raw = localStorage.getItem(PREFIX + id);
    if (!raw) return null;
    const stream = JSON.parse(raw) as Stream;
    if (isFresh(stream)) return stream.url;
    localStorage.removeItem(PREFIX + id);
  } catch {
    // Storage is blocked or the entry is damaged: ask for a new URL.
  }
  return null;
}

function writeCached(id: string, stream: Stream) {
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(PREFIX)) continue;
      const old = JSON.parse(localStorage.getItem(key) ?? "null") as Stream | null;
      if (!old || !isFresh(old)) localStorage.removeItem(key);
    }
    localStorage.setItem(PREFIX + id, JSON.stringify(stream));
  } catch {
    // Storage is blocked or full: playback still works, without reuse.
  }
}

/** Call when a stream fails, so that a retry asks for a new URL. */
export function forgetStream(id: string) {
  try {
    localStorage.removeItem(PREFIX + id);
  } catch {
    // Nothing was stored.
  }
}

// Two quick clicks on one track must not pay for two streams.
const pending = new Map<string, Promise<string>>();

async function requestStream(id: string): Promise<string> {
  const stream = await getJson<Stream>(`/api/tracks/${id}/stream`, { method: "POST" });
  writeCached(id, stream);
  return stream.url;
}

export const epidemicProvider: MusicProvider = {
  async resolveStreamUrl({ id }) {
    const cached = readCached(id);
    if (cached) return cached;
    let request = pending.get(id);
    if (!request) {
      request = requestStream(id).finally(() => pending.delete(id));
      pending.set(id, request);
    }
    return request;
  },
};
