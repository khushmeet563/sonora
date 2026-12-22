/** Fetches JSON from our own API and throws the server's readable message on failure. */
export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new Error("You appear to be offline. Check your connection and try again.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) {
    throw new Error(body?.error ?? "Something went wrong. Try again.");
  }
  return body as T;
}
