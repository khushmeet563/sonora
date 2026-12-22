import { similarTracks } from "@/lib/server/epidemic";
import { fail, isUuid, rateLimited, respond } from "@/lib/server/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return fail("Unknown track.", 404);
  return (
    rateLimited(req, "similar", 30) ??
    respond(async () => ({ tracks: await similarTracks(id) }))
  );
}
