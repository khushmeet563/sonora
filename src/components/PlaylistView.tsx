"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconButton } from "./buttons";
import { ListHeader } from "./ListHeader";
import { PlayActions } from "./PlayActions";
import { PlaylistArt } from "./PlaylistArt";
import { primaryButton, quietButton } from "./styles";
import { TrackList } from "./TrackList";
import { useUi } from "./UiProvider";
import { countSongs } from "@/lib/format";
import { library, useHydrated, useLibrary } from "@/lib/library/store";

export function PlaylistView({ id }: { id: string }) {
  const { playlists } = useLibrary();
  const hydrated = useHydrated();
  const router = useRouter();
  const { toast } = useUi();
  const [mode, setMode] = useState<"view" | "rename" | "delete">("view");
  const [name, setName] = useState("");
  const playlist = playlists.find((p) => p.id === id);

  if (!hydrated) return null;
  if (!playlist) {
    return (
      <div className="page pt-16">
        <h1 className="horizon text-3xl">This playlist is not here</h1>
        <p className="mb-7 mt-4 max-w-lg text-lg text-sage">
          Playlists are saved in the browser where you made them. It may have been deleted, or made
          on another device.
        </p>
        <Link href="/library" className={primaryButton}>
          Go to library
        </Link>
      </div>
    );
  }

  return (
    <div className="page pb-16 pt-8 md:pt-12">
      <ListHeader
        art={<PlaylistArt playlist={playlist} />}
        title={playlist.name}
        detail={countSongs(playlist.tracks.length)}
        actions={
          <>
            <PlayActions tracks={playlist.tracks} />
            <IconButton
              label="Rename playlist"
              onClick={() => {
                setName(playlist.name);
                setMode("rename");
              }}
            >
              <Pencil size={18} />
            </IconButton>
            <IconButton label="Delete playlist" onClick={() => setMode("delete")}>
              <Trash2 size={18} />
            </IconButton>
          </>
        }
      />
      {mode === "rename" && (
        <form
          className="mb-8 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            library.renamePlaylist(id, name.trim());
            setMode("view");
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            autoFocus
            aria-label="Playlist name"
            className="h-11 min-w-0 flex-1 rounded-full bg-mesa px-4 sm:max-w-sm"
          />
          <button type="submit" disabled={!name.trim()} className={primaryButton}>
            Rename
          </button>
          <button type="button" className={quietButton} onClick={() => setMode("view")}>
            Cancel
          </button>
        </form>
      )}
      {mode === "delete" && (
        <div role="alert" className="mb-8 flex flex-wrap items-center gap-3">
          <p className="mr-2">Delete this playlist? This cannot be undone.</p>
          <button
            type="button"
            className={primaryButton}
            onClick={() => {
              router.push("/library");
              library.deletePlaylist(id);
              toast(`${playlist.name} deleted`);
            }}
          >
            Delete
          </button>
          <button type="button" autoFocus className={quietButton} onClick={() => setMode("view")}>
            Cancel
          </button>
        </div>
      )}
      {playlist.tracks.length === 0 ? (
        <>
          <p className="mb-6 text-lg text-sage">
            This playlist is empty. Find a song, open its menu and choose Add to playlist.
          </p>
          <Link href="/discover" className={quietButton}>
            Find songs
          </Link>
        </>
      ) : (
        <TrackList
          tracks={playlist.tracks}
          remove={{
            label: "Remove from playlist",
            run: (t) => library.removeFromPlaylist(id, t.id),
          }}
        />
      )}
    </div>
  );
}
