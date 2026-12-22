"use client";

import {
  Heart,
  ListEnd,
  ListMusic,
  ListStart,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { IconButton } from "./buttons";
import { primaryButton } from "./styles";
import { getJson } from "@/lib/api";
import { countSongs } from "@/lib/format";
import { library, useLibrary } from "@/lib/library/store";
import { usePlayer } from "@/lib/player/PlayerContext";
import type { Track } from "@/lib/providers/types";

export type RemoveAction = { label: string; run: (track: Track) => void };
type Menu = { track: Track; anchor: HTMLElement; remove?: RemoveAction };

type UiApi = {
  openMenu: (menu: Menu) => void;
  /** Opens the playlist picker. Without a track it only makes a new playlist. */
  openPlaylists: (track: Track | null) => void;
  playSimilar: (track: Track) => Promise<void>;
  toast: (message: string) => void;
};

const UiContext = createContext<UiApi | null>(null);

export function useUi(): UiApi {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used inside UiProvider");
  return ctx;
}

export function UiProvider({ children }: { children: ReactNode }) {
  const { playQueue } = usePlayer();
  const [menu, setMenu] = useState<Menu | null>(null);
  const [picker, setPicker] = useState<{ track: Track | null } | null>(null);
  const [message, setMessage] = useState<{ text: string } | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [message]);

  const toast = useCallback((text: string) => setMessage({ text }), []);

  const playSimilar = useCallback(
    async (track: Track) => {
      try {
        const { tracks } = await getJson<{ tracks: Track[] }>(`/api/tracks/${track.id}/similar`);
        if (tracks.length === 0) return toast("No similar songs found.");
        playQueue(tracks, 0);
        toast(`Playing songs like ${track.title}`);
      } catch (e) {
        toast(e instanceof Error ? e.message : "Could not find similar songs.");
      }
    },
    [playQueue, toast],
  );

  const api = useMemo<UiApi>(
    () => ({
      openMenu: setMenu,
      openPlaylists: (track) => setPicker({ track }),
      playSimilar,
      toast,
    }),
    [playSimilar, toast],
  );

  return (
    <UiContext.Provider value={api}>
      {children}
      {menu && <TrackMenu key={menu.track.id} {...menu} onClose={() => setMenu(null)} />}
      {picker && <PlaylistDialog track={picker.track} onClose={() => setPicker(null)} />}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-40 z-50 flex justify-center md:bottom-28"
      >
        {message && (
          <p className="max-w-md rounded-full bg-dune px-5 py-2.5 text-sm font-semibold text-night">
            {message.text}
          </p>
        )}
      </div>
    </UiContext.Provider>
  );
}

function TrackMenu({ track, anchor, remove, onClose }: Menu & { onClose: () => void }) {
  const p = usePlayer();
  const ui = useUi();
  const liked = useLibrary().likes.some((t) => t.id === track.id);
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const at = anchor.getBoundingClientRect();
    const below = at.bottom + el.offsetHeight + 8 < window.innerHeight;
    el.style.left = `${Math.max(8, at.right - el.offsetWidth)}px`;
    el.style.top = `${Math.max(8, below ? at.bottom + 4 : at.top - el.offsetHeight - 4)}px`;
    el.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [anchor]);

  useEffect(() => {
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("scroll", outside, true);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("scroll", outside, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  const items = [
    {
      label: "Play next",
      icon: ListStart,
      run: () => {
        p.playNext(track);
        ui.toast(`${track.title} plays next`);
      },
    },
    {
      label: "Add to queue",
      icon: ListEnd,
      run: () => {
        p.addToQueue(track);
        ui.toast(`${track.title} added to queue`);
      },
    },
    { label: "Add to playlist", icon: ListMusic, run: () => ui.openPlaylists(track) },
    { label: liked ? "Unlike" : "Like", icon: Heart, run: () => library.toggleLike(track) },
    ...(track.source === "epidemic"
      ? [{ label: "Play similar songs", icon: Sparkles, run: () => void ui.playSimilar(track) }]
      : []),
    ...(remove ? [{ label: remove.label, icon: Trash2, run: () => remove.run(track) }] : []),
  ];

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={`Options for ${track.title}`}
      className="fixed z-50 w-56 rounded-xl border border-ridge bg-mesa p-1.5 shadow-2xl shadow-black/40"
      onKeyDown={(e) => {
        const all = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]")];
        const at = all.indexOf(document.activeElement as HTMLElement);
        if (e.key === "ArrowDown") all[(at + 1) % all.length]?.focus();
        else if (e.key === "ArrowUp") all.at(at - 1)?.focus();
        else if (e.key === "Escape" || e.key === "Tab") {
          onClose();
          anchor.focus();
        } else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {items.map(({ label, icon: Icon, run }) => (
        <button
          key={label}
          type="button"
          role="menuitem"
          tabIndex={-1}
          onClick={() => {
            onClose();
            anchor.focus();
            run();
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-ridge focus-visible:bg-ridge"
        >
          <Icon size={17} className="text-sage" />
          {label}
        </button>
      ))}
    </div>
  );
}

function PlaylistDialog({ track, onClose }: { track: Track | null; onClose: () => void }) {
  const { playlists } = useLibrary();
  const { toast } = useUi();
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-labelledby="playlist-dialog-title"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-mesa text-dune"
    >
      <div className="p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="playlist-dialog-title" className="horizon text-xl">
            {track ? "Add to playlist" : "New playlist"}
          </h2>
          <IconButton label="Close" className="-mr-2 -mt-2" onClick={() => ref.current?.close()}>
            <X size={18} />
          </IconButton>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = name.trim();
            if (!trimmed) return;
            library.createPlaylist(trimmed, track ? [track] : []);
            toast(`${trimmed} created`);
            ref.current?.close();
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            autoFocus
            aria-label="Playlist name"
            placeholder="Playlist name"
            className="h-11 min-w-0 flex-1 rounded-full bg-night px-4 placeholder:text-sage"
          />
          <button type="submit" disabled={!name.trim()} className={primaryButton}>
            <Plus size={18} />
            Create
          </button>
        </form>
        {track && playlists.length > 0 && (
          <ul className="mt-5 max-h-72 overflow-y-auto">
            {playlists.map((list) => (
              <li key={list.id}>
                <button
                  type="button"
                  className="flex w-full items-baseline justify-between gap-4 rounded-lg px-3 py-3 text-left hover:bg-ridge"
                  onClick={() => {
                    library.addToPlaylist(list.id, track);
                    toast(`Added to ${list.name}`);
                    ref.current?.close();
                  }}
                >
                  <span className="truncate font-medium">{list.name}</span>
                  <span className="shrink-0 text-sm text-sage">{countSongs(list.tracks.length)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
