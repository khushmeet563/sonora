import { Cover, TrackCover } from "./Cover";
import type { Playlist } from "@/lib/library/store";

export function PlaylistArt({ playlist }: { playlist: Playlist }) {
  const { tracks } = playlist;
  if (tracks.length < 4) {
    return <Cover src={tracks[0]?.artworkUrl} seed={playlist.id} className="size-full" />;
  }
  return (
    <div className="grid aspect-square grid-cols-2">
      {tracks.slice(0, 4).map((t) => (
        <TrackCover key={t.id} track={t} className="size-full" />
      ))}
    </div>
  );
}
