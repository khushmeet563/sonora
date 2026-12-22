"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { quietButton } from "./styles";
import { SEARCH_INPUT_ID } from "./Shell";
import { TrackList } from "./TrackList";
import { getJson } from "@/lib/api";
import type { Tag, Track } from "@/lib/providers/types";

type Page = { tracks: Track[]; hasMore: boolean };
type Results = Page & { key: string; nextOffset: number };

const PAGE_SIZE = 40;
const TYPING_PAUSE_MS = 400;

const chip = (on: boolean) =>
  `shrink-0 snap-start rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
    on ? "bg-dune text-night" : "bg-mesa text-dune hover:bg-ridge"
  }`;

function Chips({
  label,
  tags,
  selected,
  onSelect,
}: {
  label: string;
  tags: Tag[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="shelf gap-2 py-1">
      {tags.map((tag) => (
        <button
          key={tag.id}
          type="button"
          aria-pressed={selected === tag.id}
          onClick={() => onSelect(selected === tag.id ? "" : tag.id)}
          className={chip(selected === tag.id)}
        >
          {tag.name}
        </button>
      ))}
    </div>
  );
}

export function Discover({ genres, moods }: { genres: Tag[]; moods: Tag[] }) {
  // The address holds the search, so results can be bookmarked and survive going back.
  const params = useSearchParams();
  const key = params.toString();
  const genre = params.get("genre") ?? "";
  const mood = params.get("mood") ?? "";
  const sort = params.get("sort") ?? "";
  const instrumental = params.get("instrumental") === "1";
  const searched = Boolean(params.get("q"));

  const [text, setText] = useState(params.get("q") ?? "");
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const latestKey = useRef(key);

  const set = (name: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(name, value);
    else next.delete(name);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (text.trim() !== (new URLSearchParams(window.location.search).get("q") ?? "")) {
        set("q", text.trim());
      }
    }, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const query = (offset: number) => {
    const q = new URLSearchParams(key);
    // With nothing typed there is no relevance to sort by, so show what people play most.
    if (!q.get("sort") && !q.get("q")) q.set("sort", "popularity");
    q.set("offset", String(offset));
    return `/api/search?${q}`;
  };

  useEffect(() => {
    latestKey.current = key;
    const request = new AbortController();
    setError(null);
    getJson<Page>(query(0), { signal: request.signal })
      .then((page) => setResults({ ...page, key, nextOffset: PAGE_SIZE }))
      .catch((e: Error) => {
        if (!request.signal.aborted) setError(e.message);
      });
    return () => request.abort();
    // `query` only depends on `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const loadMore = async () => {
    if (!results) return;
    setLoadingMore(true);
    try {
      const page = await getJson<Page>(query(results.nextOffset));
      if (latestKey.current !== results.key) return;
      const seen = new Set(results.tracks.map((t) => t.id));
      setResults({
        key: results.key,
        hasMore: page.hasMore,
        nextOffset: results.nextOffset + PAGE_SIZE,
        tracks: [...results.tracks, ...page.tracks.filter((t) => !seen.has(t.id))],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load more songs.");
    } finally {
      setLoadingMore(false);
    }
  };

  const stale = results !== null && results.key !== key;

  return (
    <div className="page pb-16 pt-8 md:pt-12">
      <h1 className="horizon text-3xl md:text-5xl">Discover</h1>
      <form
        role="search"
        className="relative mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          set("q", text.trim());
        }}
      >
        <Search size={22} className="absolute left-5 top-1/2 -translate-y-1/2 text-sage" />
        <input
          id={SEARCH_INPUT_ID}
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={200}
          autoComplete="off"
          aria-label="Search music"
          placeholder="A song, an artist, or “calm music for a night drive”"
          className="h-14 w-full rounded-full bg-mesa pl-14 pr-6 text-lg placeholder:text-sage"
        />
      </form>
      <div className="mt-5 space-y-2">
        <Chips label="Genre" tags={genres} selected={genre} onSelect={(id) => set("genre", id)} />
        <Chips label="Mood" tags={moods} selected={mood} onSelect={(id) => set("mood", id)} />
      </div>
      <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <label className="flex items-center gap-2.5">
          <input
            type="checkbox"
            checked={instrumental}
            onChange={(e) => set("instrumental", e.target.checked ? "1" : "")}
            className="size-4 accent-bloom"
          />
          No vocals
        </label>
        <label className="flex items-center gap-2 text-sage">
          Sort by
          <select
            value={sort || (searched ? "relevance" : "popularity")}
            onChange={(e) => set("sort", e.target.value)}
            className="rounded-lg bg-mesa px-3 py-2 font-semibold text-dune"
          >
            {searched && <option value="relevance">Best match</option>}
            <option value="popularity">Most popular</option>
            <option value="date">Newest</option>
          </select>
        </label>
      </div>

      {error && (
        <div role="alert" className="my-6 flex flex-wrap items-center gap-4">
          <p className="text-marigold">{error}</p>
          <button type="button" className={quietButton} onClick={() => setAttempt(attempt + 1)}>
            Try again
          </button>
        </div>
      )}
      {!results && !error && (
        <div role="status" className="animate-pulse space-y-3">
          <span className="sr-only">Loading songs</span>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-14 rounded-xl bg-mesa" />
          ))}
        </div>
      )}
      {results && (
        <div aria-busy={stale} className={`transition-opacity ${stale ? "opacity-50" : ""}`}>
          {results.tracks.length === 0 ? (
            <p className="py-6 text-lg text-sage">
              No songs match. Try fewer filters or different words.
            </p>
          ) : (
            <TrackList tracks={results.tracks} />
          )}
          {results.hasMore && !stale && (
            <div className="mt-8 flex justify-center">
              <button type="button" disabled={loadingMore} onClick={loadMore} className={quietButton}>
                {loadingMore ? "Loading" : "Show more songs"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
