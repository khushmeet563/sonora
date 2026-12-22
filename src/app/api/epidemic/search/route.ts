import { epidemicFetch } from "@/lib/epidemicApi";
import type { Track } from "@/lib/providers/types";

type SearchResponse = {
  tracks: {
    id: string;
    title: string;
    mainArtists: string[];
    featuredArtists: string[];
    length: number;
    images?: { S?: string };
  }[];
};

export async function GET(req: Request) {
  const term = new URL(req.url).searchParams.get("q")?.trim().slice(0, 200);
  const params = new URLSearchParams({ limit: "60" });
  if (term) params.set("term", term);

  // Epidemic Sound allows caching track data for at most 60 minutes.
  const result = await epidemicFetch<SearchResponse>(`/v0/tracks/search?${params}`, {
    next: { revalidate: 3600 },
  });
  if ("response" in result) return result.response;

  const tracks: Track[] = result.data.tracks.map((t) => ({
    id: t.id,
    title: t.title,
    artist: [...t.mainArtists, ...t.featuredArtists].join(", ") || "Unknown artist",
    durationSec: t.length,
    artworkUrl: t.images?.S,
    source: "epidemic",
  }));
  return Response.json({ tracks });
}
