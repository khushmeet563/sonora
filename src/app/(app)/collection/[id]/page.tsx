import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cover } from "@/components/Cover";
import { ListHeader } from "@/components/ListHeader";
import { PlayActions } from "@/components/PlayActions";
import { TrackList } from "@/components/TrackList";
import { countSongs } from "@/lib/format";
import { getCollection, MusicError } from "@/lib/server/epidemic";
import { isUuid } from "@/lib/server/http";

type Props = { params: Promise<{ id: string }> };

async function load({ params }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  try {
    return await getCollection(id);
  } catch (e) {
    if (e instanceof MusicError && e.status === 404) notFound();
    throw e;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await load(props)).name };
}

export default async function CollectionPage(props: Props) {
  const collection = await load(props);
  return (
    <div className="page pb-16 pt-8 md:pt-12">
      <ListHeader
        art={<Cover src={collection.artworkUrl} seed={collection.id} eager className="size-full" />}
        title={collection.name}
        detail={countSongs(collection.tracks.length)}
        actions={<PlayActions tracks={collection.tracks} />}
      />
      <TrackList tracks={collection.tracks} />
    </div>
  );
}
