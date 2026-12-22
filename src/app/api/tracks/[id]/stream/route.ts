import { createStream } from "@/lib/server/epidemic";
import { fail, isUuid, rateLimited, respond } from "@/lib/server/http";

type Context = { params: Promise<{ id: string }> };

// POST, because every call spends credits: nothing should prefetch or cache it.
export async function POST(req: Request, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return fail("Unknown track.", 404);

  // Browsers send this header; it stops other websites from spending our credits.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail("Not allowed.", 403);

  return rateLimited(req, "stream", 20) ?? respond(() => createStream(id));
}
