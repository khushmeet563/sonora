import { searchTracks, SORTS, type Sort } from "@/lib/server/epidemic";
import { fail, rateLimited, respond } from "@/lib/server/http";

const TAG = /^[a-z0-9-]{1,60}$/;

export async function GET(req: Request) {
  const limited = rateLimited(req, "search", 60);
  if (limited) return limited;

  const q = new URL(req.url).searchParams;
  const genre = q.get("genre") || undefined;
  const mood = q.get("mood") || undefined;
  const sort = (q.get("sort") || "relevance") as Sort;
  const offset = Number(q.get("offset") ?? 0);
  if (
    (genre && !TAG.test(genre)) ||
    (mood && !TAG.test(mood)) ||
    !SORTS.includes(sort) ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > 5000
  ) {
    return fail("That search is not valid.", 400);
  }

  return respond(() =>
    searchTracks({
      term: q.get("q")?.trim().slice(0, 200) || undefined,
      genre,
      mood,
      sort,
      offset,
      instrumental: q.get("instrumental") === "1",
    }),
  );
}
