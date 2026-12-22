import "server-only";
import { MusicError } from "./epidemic";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);

export const fail = (error: string, status: number, headers?: HeadersInit) =>
  Response.json({ error }, { status, headers });

/** Runs a handler and turns a failure into a response that is safe to show. */
export async function respond(handler: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await handler());
  } catch (e) {
    if (e instanceof MusicError) return fail(e.message, e.status);
    console.error(e);
    return fail("Something went wrong. Try again.", 500);
  }
}

const hits = new Map<string, number[]>();

/**
 * Allows `max` calls per minute for each visitor. Counts live in this server instance's
 * memory, so this slows abuse down; it is not a hard cap across instances.
 */
export function rateLimited(req: Request, bucket: string, max: number): Response | null {
  const now = Date.now();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `${bucket}:${ip}`;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= max) {
    return fail("Too many requests. Wait a minute and try again.", 429, { "Retry-After": "60" });
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (now - (times.at(-1) ?? 0) > 60_000) hits.delete(k);
    }
  }
  return null;
}
