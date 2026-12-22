import type { Metadata } from "next";
import { PlaylistView } from "@/components/PlaylistView";

export const metadata: Metadata = { title: "Playlist" };

export default async function PlaylistPage({ params }: { params: Promise<{ id: string }> }) {
  return <PlaylistView id={(await params).id} />;
}
