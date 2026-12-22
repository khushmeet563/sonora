"use client";

import { useSyncExternalStore } from "react";
import type { Track } from "@/lib/providers/types";

export type Playlist = { id: string; name: string; tracks: Track[] };
export type Library = { likes: Track[]; playlists: Playlist[]; recents: Track[] };

const KEY = "sonora:library";
const MAX_RECENTS = 24;
const EMPTY: Library = { likes: [], playlists: [], recents: [] };

let state: Library = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function read(): Library {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Library> | null;
    return { ...EMPTY, ...saved };
  } catch {
    return EMPTY;
  }
}

function snapshot(): Library {
  if (!loaded) {
    loaded = true;
    state = read();
  }
  return state;
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = read();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function update(change: (library: Library) => Library) {
  state = change(snapshot());
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage is blocked or full: the change lasts until the page closes.
  }
  notify();
}

const without = (tracks: Track[], id: string) => tracks.filter((t) => t.id !== id);

const editPlaylist = (id: string, change: (p: Playlist) => Playlist) =>
  update((l) => ({
    ...l,
    playlists: l.playlists.map((p) => (p.id === id ? change(p) : p)),
  }));

export const library = {
  toggleLike: (track: Track) =>
    update((l) => ({
      ...l,
      likes: l.likes.some((t) => t.id === track.id)
        ? without(l.likes, track.id)
        : [track, ...l.likes],
    })),
  addRecent: (track: Track) =>
    update((l) => ({
      ...l,
      recents: [track, ...without(l.recents, track.id)].slice(0, MAX_RECENTS),
    })),
  createPlaylist: (name: string, tracks: Track[] = []) => {
    const playlist: Playlist = { id: crypto.randomUUID(), name, tracks };
    update((l) => ({ ...l, playlists: [playlist, ...l.playlists] }));
    return playlist;
  },
  renamePlaylist: (id: string, name: string) => editPlaylist(id, (p) => ({ ...p, name })),
  deletePlaylist: (id: string) =>
    update((l) => ({ ...l, playlists: l.playlists.filter((p) => p.id !== id) })),
  addToPlaylist: (id: string, track: Track) =>
    editPlaylist(id, (p) => ({ ...p, tracks: [...without(p.tracks, track.id), track] })),
  removeFromPlaylist: (id: string, trackId: string) =>
    editPlaylist(id, (p) => ({ ...p, tracks: without(p.tracks, trackId) })),
  /** Drops a deleted file from every list that mentions it. */
  forget: (trackId: string) =>
    update((l) => ({
      likes: without(l.likes, trackId),
      recents: without(l.recents, trackId),
      playlists: l.playlists.map((p) => ({ ...p, tracks: without(p.tracks, trackId) })),
    })),
};

export const useLibrary = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

const noop = () => () => {};
/** False while the page is still showing what the server sent, before saved data is known. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
