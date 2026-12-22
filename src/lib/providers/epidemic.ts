import type { MusicProvider, Track } from "./types";

const PREFIX = "sonora:epidemic-stream:";
const EXPIRY_MARGIN_MS = 10 * 60 * 1000;

type Stream = { url: string; expires: string };

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(body?.error ?? "Could not reach Epidemic Sound.");
  return body as T;
}

// Every stream request costs credits, but its URL works for 24 hours, so reuse it.
function readCached(id: string): string | null {
  try {
    const raw = localStorage.getItem(PREFIX + id);
    if (!raw) return null;
    const { url, expires } = JSON.parse(raw) as Stream;
    if (Date.parse(expires) - EXPIRY_MARGIN_MS > Date.now()) return url;
    localStorage.removeItem(PREFIX + id);
  } catch {
    // Storage is blocked or the entry is damaged: ask for a new URL.
  }
  return null;
}

function writeCached(id: string, stream: Stream) {
  try {
    localStorage.setItem(PREFIX + id, JSON.stringify(stream));
  } catch {
    // Storage is blocked or full: playback still works, without reuse.
  }
}

export const epidemicProvider: MusicProvider = {
  id: "epidemic",
  name: "Epidemic Sound",
  capabilities: {
    canSearch: true,
    canPlay: true,
    requiresAuth: false,
    requiresSubscription: false,
  },
  async search(query) {
    const { tracks } = await getJson<{ tracks: Track[] }>(
      `/api/epidemic/search?q=${encodeURIComponent(query.trim())}`,
    );
    return tracks;
  },
  async resolveStreamUrl(track) {
    const cached = readCached(track.id);
    if (cached) return cached;
    const stream = await getJson<Stream>(`/api/epidemic/stream/${track.id}`);
    writeCached(track.id, stream);
    return stream.url;
  },
};
