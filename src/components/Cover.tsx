import type { Track } from "@/lib/providers/types";

const SKIES = ["#ff5d8f", "#ffc24b", "#7cc6b0", "#e98a5b", "#9fb8e8"];

/** A cover. Songs without one get a small landscape, the same each time for one song. */
export function Cover({
  src,
  seed,
  className = "",
  eager = false,
}: {
  src?: string;
  seed: string;
  className?: string;
  eager?: boolean;
}) {
  if (src) {
    return (
      // The CDN already serves the right size, so next/image would only add a second hop.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`aspect-square bg-mesa object-cover ${className}`}
      />
    );
  }
  const n = [...seed].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={`aspect-square ${className}`}>
      <rect width="100" height="100" fill="#2a473f" />
      <circle cx={25 + (n % 50)} cy={32 + (n % 17)} r="17" fill={SKIES[n % SKIES.length]} />
      <path d={`M0 ${62 + (n % 9)} 30 ${50 + (n % 13)} 58 72 80 ${56 + (n % 11)} 100 68V100H0z`} fill="#18302b" />
    </svg>
  );
}

export const TrackCover = ({ track, className }: { track: Track; className?: string }) => (
  <Cover src={track.artworkUrl} seed={track.id} className={className} />
);
