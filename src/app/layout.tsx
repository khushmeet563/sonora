import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Sonora", template: "%s | Sonora" },
  description: "Search, play and keep the music you love.",
  icons: { icon: "/icon/192", apple: "/icon/180" },
  appleWebApp: { capable: true, title: "Sonora", statusBarStyle: "black-translucent" },
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: "#0f1f1c",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
