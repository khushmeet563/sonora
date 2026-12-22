import { epidemicFetch } from "@/lib/epidemicApi";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "Unknown track." }, { status: 404 });

  const result = await epidemicFetch<{ url: string; expires: string }>(
    `/v0/tracks/${id}/stream`,
    { cache: "no-store" },
  );
  if ("response" in result) return result.response;

  const { url, expires } = result.data;
  return Response.json({ url, expires });
}
