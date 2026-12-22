import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sonora",
    short_name: "Sonora",
    description: "Search, play and keep the music you love.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1f1c",
    theme_color: "#0f1f1c",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
    ],
  };
}
