// Server only: reads the API key. Import this from route handlers, never from a component.

const BASE_URL = process.env.EPIDEMIC_SOUND_BASE_URL || "https://api.epidemicsound.com";

function messageFor(status: number): string {
  if (status === 401 || status === 403) return "Epidemic Sound rejected the API key.";
  if (status === 402) return "Epidemic Sound credits have run out.";
  if (status === 404) return "This track is no longer available.";
  if (status === 429) return "Too many requests. Try again in a moment.";
  return "Epidemic Sound is not responding. Try again later.";
}

/** Calls the API and returns its JSON, or a `{ error }` response that is safe to show. */
export async function epidemicFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<{ data: T } | { response: Response }> {
  const fail = (error: string, status: number) => ({
    response: Response.json({ error }, { status }),
  });

  const key = process.env.EPIDEMIC_SOUND_API_KEY;
  if (!key) return fail("EPIDEMIC_SOUND_API_KEY is not set on the server.", 500);

  try {
    const res = await fetch(BASE_URL + path, {
      ...init,
      headers: { Accept: "application/json", Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      console.error(`Epidemic Sound ${path} failed with ${res.status}`);
      return fail(messageFor(res.status), res.status);
    }
    return { data: (await res.json()) as T };
  } catch (e) {
    console.error(`Epidemic Sound ${path} failed`, e);
    return fail(messageFor(502), 502);
  }
}
