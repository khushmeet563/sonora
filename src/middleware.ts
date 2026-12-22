import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";

// Set SONORA_ACCESS_CODE to keep strangers out, so that they cannot spend your credits.
export async function middleware(req: NextRequest) {
  const code = process.env.SONORA_ACCESS_CODE;
  if (!code) return NextResponse.next();
  if (req.cookies.get(ACCESS_COOKIE)?.value === (await accessToken(code))) {
    return NextResponse.next();
  }
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Enter the access code first." }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/unlock", req.url));
}

export const config = {
  matcher: ["/((?!_next/|icon/|manifest.webmanifest|unlock|api/unlock).*)"],
};
