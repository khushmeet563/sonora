import { ImageResponse } from "next/og";

const ALLOWED = [180, 192, 512];

// A sun behind a ridge, the same picture the player draws.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const px = Number((await params).size);
  if (!ALLOWED.includes(px)) return new Response("Not found", { status: 404 });

  return new ImageResponse(
    (
      <svg width={px} height={px} viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#0f1f1c" />
        <circle cx="54" cy="46" r="24" fill="#ff5d8f" />
        <path d="M0 74 14 60l10 8 13-20 12 18 11-9 12 12 10-14 18 19v26H0z" fill="#2f5a4d" />
        <path d="M0 86l16-10 14 8 18-12 16 11 14-8 22 12v13H0z" fill="#18302b" />
      </svg>
    ),
    { width: px, height: px, headers: { "Cache-Control": "public, max-age=604800" } },
  );
}
