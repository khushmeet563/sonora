import { cookies } from "next/headers";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";
import { fail, rateLimited } from "@/lib/server/http";

export async function POST(req: Request) {
  const limited = rateLimited(req, "unlock", 8);
  if (limited) return limited;

  const code = process.env.SONORA_ACCESS_CODE;
  const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
  if (!code || typeof body?.code !== "string") return fail("Enter the access code.", 400);

  const expected = await accessToken(code);
  if ((await accessToken(body.code.trim())) !== expected) {
    return fail("That code is not right. Check it and try again.", 401);
  }
  (await cookies()).set(ACCESS_COOKIE, expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 90,
    path: "/",
  });
  return Response.json({ ok: true });
}
