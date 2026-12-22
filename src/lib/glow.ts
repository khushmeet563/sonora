"use client";

import { useEffect, useState } from "react";

const cache = new Map<string, Promise<string | null>>();

/** Finds the hue that most of a cover's vivid pixels share. */
async function readGlow(url: string): Promise<string | null> {
  const image = new Image();
  image.src = `/_next/image?url=${encodeURIComponent(url)}&w=64&q=75`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, 24, 24);
  const { data } = context.getImageData(0, 0, 24, 24);

  const bins = new Array<number>(24).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]! / 255;
    const g = data[i + 1]! / 255;
    const b = data[i + 2]! / 255;
    const max = Math.max(r, g, b);
    const chroma = max - Math.min(r, g, b);
    if (chroma < 0.12) continue;
    const sector =
      max === r ? ((g - b) / chroma + 6) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
    const bin = Math.floor(sector * 4) % 24;
    bins[bin] = bins[bin]! + chroma;
  }
  const best = Math.max(...bins);
  return best < 4 ? null : `hsl(${bins.indexOf(best) * 15 + 7} 62% 46%)`;
}

/** A colour taken from a cover, or undefined while loading and for grey covers. */
export function useGlow(url: string | undefined): string | undefined {
  const [result, setResult] = useState<{ url: string; glow: string | null } | null>(null);

  useEffect(() => {
    if (!url) return;
    let request = cache.get(url);
    if (!request) {
      request = readGlow(url).catch(() => null);
      cache.set(url, request);
    }
    let active = true;
    void request.then((glow) => active && setResult({ url, glow }));
    return () => {
      active = false;
    };
  }, [url]);

  return result && result.url === url ? (result.glow ?? undefined) : undefined;
}
