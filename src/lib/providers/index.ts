import { epidemicProvider } from "./epidemic";
import { localProvider } from "./local";
import type { MusicProvider, Track, TrackSource } from "./types";

const providers: Record<TrackSource, MusicProvider> = {
  local: localProvider,
  epidemic: epidemicProvider,
};

export function resolveStreamUrl(track: Track): Promise<string> {
  return providers[track.source].resolveStreamUrl(track);
}
