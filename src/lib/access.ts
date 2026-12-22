export const ACCESS_COOKIE = "sonora_access";

/** The cookie value for an access code: a hash, so the code itself is never stored. */
export async function accessToken(code: string): Promise<string> {
  const bytes = new TextEncoder().encode(`sonora-access:${code}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
