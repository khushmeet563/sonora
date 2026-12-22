"use client";

import type Hls from "hls.js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { library } from "@/lib/library/store";
import { resolveStreamUrl } from "@/lib/providers";
import { forgetStream } from "@/lib/providers/epidemic";
import type { Track } from "@/lib/providers/types";
import * as Q from "./queue";
import type { RepeatMode } from "./queue";

const SAVED_KEY = "sonora:player";
const PLAY_ERROR = "This song could not be played. Press play to try again.";

type Saved = { tracks: Track[]; index: number; volume: number };

type PlayerApi = {
  current: Track | null;
  queue: Track[];
  index: number;
  playing: boolean;
  loading: boolean;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  error: string | null;
  playQueue: (tracks: Track[], startIndex?: number) => void;
  jumpTo: (index: number) => void;
  playNext: (track: Track) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  seekBy: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
};

type Progress = { time: number; duration: number };

const PlayerContext = createContext<PlayerApi | null>(null);
// Separate, because it changes several times a second and most components do not need it.
const ProgressContext = createContext<Progress>({ time: 0, duration: 0 });

export function usePlayer(): PlayerApi {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}

export const useProgress = () => useContext(ProgressContext);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobRef = useRef<string | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  /** The track object the audio element holds. Null means play must load it first. */
  const loadedRef = useRef<Track | null>(null);
  const endedRef = useRef<() => void>(() => {});

  const [queue, setQueue] = useState<Q.Queue>(Q.emptyQueue);
  /** Set to a new object to load and play a track, even the same one again. */
  const [request, setRequest] = useState<{ track: Track } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<Progress>({ time: 0, duration: 0 });
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [error, setError] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);

  const current = queue.tracks[queue.index] ?? null;

  // Create the audio element once.
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const events = new AbortController();
    const on = (name: string, handler: () => void) =>
      audio.addEventListener(name, handler, { signal: events.signal });
    const update = () =>
      setProgress({
        time: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      });
    on("timeupdate", update);
    on("durationchange", update);
    on("seeked", update);
    on("play", () => setPlaying(true));
    on("pause", () => setPlaying(false));
    on("ended", () => endedRef.current());

    return () => {
      events.abort();
      audio.pause();
      hlsRef.current?.destroy();
      hlsRef.current = null;
      if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    };
  }, []);

  // Bring back the last queue, paused. Nothing loads until play, so it costs no credits.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null") as Saved | null;
      if (saved) {
        setQueue({ tracks: saved.tracks, index: saved.index, original: null });
        setVolumeState(saved.volume);
      }
    } catch {
      // Nothing usable was saved.
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      const saved: Saved = { tracks: queue.tracks, index: queue.index, volume };
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {
      // Storage is blocked or full: the queue is not remembered.
    }
  }, [restored, queue, volume]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
    audioRef.current.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !request) return;
    const { track } = request;
    let cancelled = false;

    const failed = (message: string) => {
      loadedRef.current = null;
      if (track.source === "epidemic") forgetStream(track.id);
      audio.pause();
      setLoading(false);
      setError(message);
    };

    loadedRef.current = null;
    audio.pause();
    setError(null);
    setLoading(true);
    setProgress({ time: 0, duration: track.durationSec ?? 0 });

    (async () => {
      try {
        const url = await resolveStreamUrl(track);
        // Browsers other than Safari need hls.js to play HLS (.m3u8) streams.
        const HlsPlayer = new URL(url).pathname.endsWith(".m3u8")
          ? (await import("hls.js")).default
          : null;
        if (cancelled) {
          if (url.startsWith("blob:")) URL.revokeObjectURL(url);
          return;
        }
        if (blobRef.current) URL.revokeObjectURL(blobRef.current);
        blobRef.current = url.startsWith("blob:") ? url : null;
        hlsRef.current?.destroy();
        hlsRef.current = null;
        if (HlsPlayer?.isSupported()) {
          const hls = new HlsPlayer();
          hlsRef.current = hls;
          hls.on(HlsPlayer.Events.ERROR, (_event, data) => {
            if (!data.fatal || hlsRef.current !== hls) return;
            hls.destroy();
            hlsRef.current = null;
            failed(PLAY_ERROR);
          });
          hls.loadSource(url);
          hls.attachMedia(audio);
        } else {
          audio.src = url;
        }
        loadedRef.current = track;
        await audio.play();
        if (cancelled) return;
        setLoading(false);
        library.addRecent(track);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof DOMException) {
          // The browser wants another tap before it plays sound. The song is ready.
          if (e.name === "NotAllowedError" || e.name === "AbortError") setLoading(false);
          else failed(PLAY_ERROR);
        } else {
          failed(e instanceof Error ? e.message : PLAY_ERROR);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [request]);

  const playFrom = useCallback((q: Q.Queue) => {
    setQueue(q);
    const track = q.tracks[q.index];
    if (track) setRequest({ track });
  }, []);

  const playQueue = useCallback(
    (tracks: Track[], startIndex?: number) => {
      const first = startIndex ?? (shuffle ? Math.floor(Math.random() * tracks.length) : 0);
      playFrom(Q.start(tracks, first, shuffle));
    },
    [playFrom, shuffle],
  );

  const jumpTo = useCallback((index: number) => playFrom({ ...queue, index }), [playFrom, queue]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !loadedRef.current) return;
    audio.currentTime = seconds;
    setProgress((p) => ({ ...p, time: seconds }));
  }, []);

  const seekBy = useCallback(
    (seconds: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      seek(Math.min(Math.max(audio.currentTime + seconds, 0), audio.duration || 0));
    },
    [seek],
  );

  const next = useCallback(() => {
    const index = Q.nextIndex(queue, repeat);
    if (index !== null) playFrom({ ...queue, index });
  }, [queue, repeat, playFrom]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if ((audio && loadedRef.current && audio.currentTime > 3) || queue.index <= 0) seek(0);
    else playFrom({ ...queue, index: queue.index - 1 });
  }, [queue, playFrom, seek]);

  useEffect(() => {
    endedRef.current = () => {
      const audio = audioRef.current;
      const index = Q.nextIndex(queue, repeat);
      if (audio && (repeat === "one" || index === queue.index)) {
        audio.currentTime = 0;
        void audio.play();
      } else if (index !== null) {
        playFrom({ ...queue, index });
      }
    };
  });

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !current || loading) return;
    if (loadedRef.current !== current) setRequest({ track: current });
    else if (audio.paused) audio.play().catch(() => setError(PLAY_ERROR));
    else audio.pause();
  }, [current, loading]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    setMuted(false);
  }, []);

  // Media Session: lock screen and keyboard media keys.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    session.metadata = current
      ? new MediaMetadata({
          title: current.title,
          artist: current.artist,
          artwork: current.artworkLargeUrl
            ? [{ src: current.artworkLargeUrl, sizes: "600x600", type: "image/jpeg" }]
            : [],
        })
      : null;
    session.setActionHandler("play", toggle);
    session.setActionHandler("pause", toggle);
    session.setActionHandler("previoustrack", prev);
    session.setActionHandler("nexttrack", next);
    session.setActionHandler("seekto", (d) => d.seekTime !== undefined && seek(d.seekTime));
  }, [current, toggle, next, prev, seek]);

  const value = useMemo<PlayerApi>(
    () => ({
      current,
      queue: queue.tracks,
      index: queue.index,
      playing,
      loading,
      volume,
      muted,
      shuffle,
      repeat,
      error,
      playQueue,
      jumpTo,
      playNext: (track) => setQueue((q) => Q.insertNext(q, [track])),
      addToQueue: (track) => setQueue((q) => Q.append(q, [track])),
      removeFromQueue: (index) => setQueue((q) => Q.removeAt(q, index)),
      toggle,
      next,
      prev,
      seek,
      seekBy,
      setVolume,
      toggleMute: () => setMuted((m) => !m),
      toggleShuffle: () => {
        setShuffle(!shuffle);
        setQueue(shuffle ? Q.turnShuffleOff : (q) => Q.turnShuffleOn(q));
      },
      cycleRepeat: () => setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off")),
    }),
    [
      current, queue, playing, loading, volume, muted, shuffle, repeat, error,
      playQueue, jumpTo, toggle, next, prev, seek, seekBy, setVolume,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>
      <ProgressContext.Provider value={progress}>{children}</ProgressContext.Provider>
    </PlayerContext.Provider>
  );
}
