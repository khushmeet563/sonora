"use client";

import { Plus, Upload } from "lucide-react";
import Link from "next/link";
import { useState, type DragEvent } from "react";
import { PlayActions } from "./PlayActions";
import { PlaylistArt } from "./PlaylistArt";
import { primaryButton } from "./styles";
import { TrackList } from "./TrackList";
import { useUi } from "./UiProvider";
import { countSongs } from "@/lib/format";
import { useHydrated, useLibrary } from "@/lib/library/store";
import { useFiles } from "@/lib/library/useFiles";

const TABS = [
  { id: "liked", label: "Liked" },
  { id: "playlists", label: "Playlists" },
  { id: "files", label: "Your files" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function LibraryView() {
  const [tab, setTab] = useState<Tab>("liked");
  const hydrated = useHydrated();

  return (
    <div className="page pb-16 pt-8 md:pt-12">
      <h1 className="horizon text-3xl md:text-5xl">Library</h1>
      <div
        role="tablist"
        aria-label="Library"
        className="mb-7 mt-6 flex gap-2"
        onKeyDown={(e) => {
          const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          const at = TABS.findIndex((t) => t.id === tab);
          const next = TABS[(at + step + TABS.length) % TABS.length]!;
          setTab(next.id);
          document.getElementById(`tab-${next.id}`)?.focus();
        }}
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls="library-panel"
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-2 font-semibold transition-colors ${
              tab === id ? "bg-dune text-night" : "bg-mesa hover:bg-ridge"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div id="library-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {hydrated && (tab === "liked" ? <Liked /> : tab === "playlists" ? <Playlists /> : <Files />)}
      </div>
    </div>
  );
}

function Liked() {
  const { likes } = useLibrary();
  if (likes.length === 0) {
    return (
      <div className="max-w-lg">
        <p className="mb-6 text-lg text-sage">Songs you like are kept here. Tap the heart on any song.</p>
        <Link href="/discover" className={primaryButton}>
          Find songs
        </Link>
      </div>
    );
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <PlayActions tracks={likes} />
        <span className="ml-2 text-sage">{countSongs(likes.length)}</span>
      </div>
      <TrackList tracks={likes} />
    </>
  );
}

function Playlists() {
  const { playlists } = useLibrary();
  const { openPlaylists } = useUi();
  return (
    <>
      {playlists.length === 0 && (
        <p className="mb-6 max-w-lg text-lg text-sage">
          Make a playlist, then add songs to it from any song&apos;s menu.
        </p>
      )}
      <button type="button" className={primaryButton} onClick={() => openPlaylists(null)}>
        <Plus size={18} />
        New playlist
      </button>
      <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
        {playlists.map((list) => (
          <li key={list.id}>
            <Link href={`/playlist/${list.id}`} className="block rounded-xl">
              <span className="block overflow-hidden rounded-xl">
                <PlaylistArt playlist={list} />
              </span>
              <span className="mt-3 block truncate font-semibold">{list.name}</span>
              <span className="block text-sm text-sage">{countSongs(list.tracks.length)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Files() {
  const { files, adding, error, add, remove } = useFiles();
  const [over, setOver] = useState(false);

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void add([...e.dataTransfer.files]);
  };

  return (
    <>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`mb-6 rounded-2xl border-2 border-dashed p-6 transition-colors md:p-8 ${
          over ? "border-bloom bg-mesa" : "border-ridge"
        }`}
      >
        <p className="max-w-prose text-sage">
          Add audio files you own by dropping them here. They stay in this browser and are never
          uploaded.
        </p>
        <label
          className={`mt-5 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-marigold ${primaryButton}`}
        >
          <Upload size={18} />
          {adding ? "Adding files" : "Choose files"}
          <input
            type="file"
            accept="audio/*"
            multiple
            disabled={adding}
            className="sr-only"
            onChange={(e) => {
              const chosen = [...(e.target.files ?? [])];
              e.target.value = "";
              if (chosen.length) void add(chosen);
            }}
          />
        </label>
        {error && (
          <p role="alert" className="mt-4 text-marigold">
            {error}
          </p>
        )}
      </div>
      {files && files.length > 0 && (
        <TrackList
          tracks={files}
          remove={{ label: "Delete from this device", run: (t) => void remove(t.id) }}
        />
      )}
    </>
  );
}
