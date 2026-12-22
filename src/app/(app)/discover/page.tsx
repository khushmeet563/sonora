import type { Metadata } from "next";
import { Discover } from "@/components/Discover";
import { listGenres, listMoods } from "@/lib/server/epidemic";

export const metadata: Metadata = { title: "Discover" };
export const dynamic = "force-dynamic";

export default async function DiscoverPage() {
  const [genres, moods] = await Promise.all([listGenres(), listMoods()]);
  return <Discover genres={genres} moods={moods} />;
}
