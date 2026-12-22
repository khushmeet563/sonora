"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TrackList } from "@/components/TrackList";
import { getProvider } from "@/lib/providers";
import type { Track } from "@/lib/providers/types";

export default function DiscoverPage() {
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const search = useCallback(async (q: string) => {
    const request = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const found = await getProvider("epidemic").search(q);
      if (request === latest.current) setTracks(found);
    } catch (e) {
      if (request === latest.current) {
        setError(e instanceof Error ? e.message : "Could not search for music.");
      }
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void search("");
  }, [search]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-semibold">Discover</h1>
      <p className="mb-6 mt-2 text-sm text-muted">Music from Epidemic Sound.</p>
      <form
        className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          void search(query);
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Song, artist, mood or genre"
          aria-label="Search music"
          className="min-w-0 rounded-full sm:flex-1 border border-line bg-panel px-4 py-2 text-sm placeholder:text-muted"
        />
        <button
          type="submit"
          className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-4 py-2 text-sm font-medium text-ink"
        >
          <Search size={16} />
          Search
        </button>
      </form>
      {loading ? (
        <p className="text-sm text-muted">Searching…</p>
      ) : error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : tracks.length === 0 ? (
        <p className="text-sm text-muted">No tracks found.</p>
      ) : (
        <TrackList tracks={tracks} />
      )}
    </div>
  );
}
