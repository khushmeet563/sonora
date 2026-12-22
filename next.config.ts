import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Only used to read a cover's colour: the CDN sends no CORS headers, so a canvas
    // cannot read its images unless they come from our own origin.
    remotePatterns: [{ protocol: "https", hostname: "cdn.epidemicsound.com" }],
  },
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
};

export default config;
