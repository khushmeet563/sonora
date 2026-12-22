import "server-only";
import type { Collection, Tag, Track } from "@/lib/providers/types";

const BASE_URL = process.env.EPIDEMIC_SOUND_BASE_URL || "https://api.epidemicsound.com";
// Epidemic Sound allows caching for 60 minutes. Next.js can serve a stale entry once more
// after it expires, so stay well below that.
const CATALOGUE_TTL_SEC = 30 * 60;
const RETRYABLE = new Set([429, 502, 503, 504]);
const MAX_ATTEMPTS = 3;
const MAX_WAIT_MS = 2000;

/** An error whose message is safe to show to the person using the app. */
export class MusicError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function errorFor(status: number): MusicError {
  switch (status) {
    case 401:
    case 403:
      return new MusicError("Epidemic Sound rejected the API key. Check it in your settings.", 502);
    case 402:
      return new MusicError("Your Epidemic Sound credits have run out.", 402);
    case 404:
      return new MusicError("This is no longer available on Epidemic Sound.", 404);
    case 429:
      return new MusicError("Too many requests right now. Try again in a moment.", 429);
    default:
      return new MusicError("Epidemic Sound is not responding. Try again soon.", 502);
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const key = process.env.EPIDEMIC_SOUND_API_KEY;
  if (!key) throw new MusicError("EPIDEMIC_SOUND_API_KEY is not set on the server.", 500);

  for (let attempt = 1; ; attempt++) {
    let res: Response | null = null;
    try {
      res = await fetch(BASE_URL + path, {
        ...init,
        headers: { Accept: "application/json", Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return (await res.json()) as T;
    } catch (e) {
      console.error(`Epidemic Sound ${path} failed`, e);
      throw errorFor(502);
    }

    const retryAfterMs = Number(res.headers.get("Retry-After")) * 1000;
    const waitMs = retryAfterMs > 0 ? retryAfterMs : 150 * 2 ** attempt;
    if (!RETRYABLE.has(res.status) || attempt >= MAX_ATTEMPTS || waitMs > MAX_WAIT_MS) {
      console.error(`Epidemic Sound ${path} failed with ${res.status}`);
      throw errorFor(res.status);
    }
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
}

const catalogue = <T>(path: string) =>
  request<T>(path, { next: { revalidate: CATALOGUE_TTL_SEC } });

type Images = { XS?: string; S?: string; M?: string } | null;
type ApiTrack = {
  id: string;
  title: string;
  mainArtists: string[];
  featuredArtists: string[];
  length: number;
  bpm: number | null;
  images: Images;
  waveformUrl: string | null;
  moods: { name: string }[];
  genres: { name: string }[];
};
type ApiCollection = {
  id: string;
  name: string;
  availableTracks: number;
  images: Images;
  tracks: ApiTrack[];
};
type ApiTag = { id: string; name: string; images: Images };

function toTrack(t: ApiTrack): Track {
  return {
    id: t.id,
    title: t.title,
    artist: [...t.mainArtists, ...t.featuredArtists].join(", ") || "Unknown artist",
    durationSec: t.length,
    artworkUrl: t.images?.S,
    artworkLargeUrl: t.images?.M,
    waveformUrl: t.waveformUrl ?? undefined,
    bpm: t.bpm ?? undefined,
    tags: [...new Set([...t.genres, ...t.moods].map((x) => x.name))].slice(0, 4),
    source: "epidemic",
  };
}

const toCollection = (c: ApiCollection): Collection => ({
  id: c.id,
  name: c.name,
  trackCount: c.availableTracks,
  artworkUrl: c.images?.S,
});

const toTag = (t: ApiTag): Tag => ({ id: t.id, name: t.name, artworkUrl: t.images?.S });

export const PAGE_SIZE = 40;
export const SORTS = ["relevance", "popularity", "date"] as const;
export type Sort = (typeof SORTS)[number];

export type SearchInput = {
  term?: string;
  genre?: string;
  mood?: string;
  instrumental?: boolean;
  sort?: Sort;
  offset?: number;
  limit?: number;
};

export async function searchTracks(input: SearchInput) {
  const limit = input.limit ?? PAGE_SIZE;
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(input.offset ?? 0),
    sort: input.sort ?? "relevance",
    order: "desc",
  });
  if (input.term) params.set("term", input.term);
  if (input.genre) params.set("genre", input.genre);
  if (input.mood) params.set("mood", input.mood);
  if (input.instrumental) params.set("vocalType", "NONE");

  const data = await catalogue<{ tracks: ApiTrack[]; links?: { next: string | null } }>(
    `/v0/tracks/search?${params}`,
  );
  return { tracks: data.tracks.map(toTrack), hasMore: Boolean(data.links?.next) };
}

export async function listCollections(): Promise<Collection[]> {
  const data = await catalogue<{ collections: ApiCollection[] }>(
    "/v0/collections?excludeField=tracks&limit=20",
  );
  return data.collections.map(toCollection);
}

export async function getCollection(id: string) {
  const data = await catalogue<ApiCollection>(`/v0/collections/${id}?limit=100`);
  return { ...toCollection(data), tracks: data.tracks.map(toTrack) };
}

export async function listGenres(): Promise<Tag[]> {
  const data = await catalogue<{ genres: ApiTag[] }>("/v0/genres?type=featured&limit=20");
  return data.genres.map(toTag);
}

export async function listMoods(): Promise<Tag[]> {
  const data = await catalogue<{ moods: ApiTag[] }>("/v0/moods?type=featured&limit=20");
  return data.moods.map(toTag);
}

export async function similarTracks(id: string): Promise<Track[]> {
  const data = await catalogue<{ tracks: ApiTrack[] }>(`/v0/tracks/${id}/similar?limit=25`);
  return data.tracks.map(toTrack);
}

/** Costs credits on every successful call. Never call this from a page render. */
export async function createStream(id: string) {
  const { url, expires } = await request<{ url: string; expires: string }>(
    `/v0/tracks/${id}/stream`,
    { cache: "no-store" },
  );
  return { url, expires };
}
