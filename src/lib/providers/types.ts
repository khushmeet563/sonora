export type TrackSource = "local" | "epidemic";

export type Track = {
  id: string;
  title: string;
  artist: string;
  durationSec?: number;
  /** About 300px square. */
  artworkUrl?: string;
  /** About 600px square. */
  artworkLargeUrl?: string;
  waveformUrl?: string;
  bpm?: number;
  tags?: string[];
  source: TrackSource;
};

export type Collection = {
  id: string;
  name: string;
  trackCount: number;
  artworkUrl?: string;
};

export type Tag = { id: string; name: string; artworkUrl?: string };

export interface MusicProvider {
  resolveStreamUrl(track: Track): Promise<string>;
}
