"use client";

import { Compass, House, Library, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconButton } from "./buttons";
import { NowPlaying } from "./NowPlaying";
import { PlayerBar } from "./PlayerBar";
import { useUi } from "./UiProvider";
import { useLibrary } from "@/lib/library/store";
import { usePlayer } from "@/lib/player/PlayerContext";

const NAV = [
  { href: "/", label: "Home", icon: House, owns: ["/collection"] },
  { href: "/discover", label: "Discover", icon: Compass, owns: [] },
  { href: "/library", label: "Library", icon: Library, owns: ["/playlist"] },
];

export const SEARCH_INPUT_ID = "search";

function useShortcuts() {
  const p = usePlayer();
  const router = useRouter();
  const handler = useRef<(e: KeyboardEvent) => void>(() => {});

  useEffect(() => {
    handler.current = (e) => {
      const target = e.target as HTMLElement;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (target.closest("input:not([type=range]), textarea, [role=menu]")) return;
      const onControl = target.closest("button, a, input");
      if (e.key === " " && !onControl) p.toggle();
      else if (e.key === "ArrowRight" && !onControl) p.seekBy(10);
      else if (e.key === "ArrowLeft" && !onControl) p.seekBy(-10);
      else if (e.key === "n") p.next();
      else if (e.key === "p") p.prev();
      else if (e.key === "m") p.toggleMute();
      else if (e.key === "/") {
        const input = document.getElementById(SEARCH_INPUT_ID);
        if (input) input.focus();
        else router.push("/discover");
      } else return;
      e.preventDefault();
    };
  });

  useEffect(() => {
    const listener = (e: KeyboardEvent) => handler.current(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { playlists } = useLibrary();
  const { openPlaylists } = useUi();
  const [expanded, setExpanded] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  useShortcuts();

  // The page scrolls inside <main>, so the browser does not reset it on navigation.
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [pathname]);

  const isActive = (item: (typeof NAV)[number]) =>
    pathname === item.href || item.owns.some((prefix) => pathname.startsWith(prefix));

  return (
    <div className="flex h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-full focus:bg-dune focus:px-5 focus:py-2.5 focus:font-semibold focus:text-night"
      >
        Skip to content
      </a>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-60 shrink-0 flex-col px-4 py-7 max-md:hidden">
          <Link href="/" className="horizon mb-8 rounded px-3 text-2xl">
            Sonora
          </Link>
          <nav aria-label="Main" className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item) ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold transition-colors ${
                  isActive(item) ? "bg-mesa text-dune" : "text-sage hover:text-dune"
                }`}
              >
                <item.icon size={20} className={isActive(item) ? "text-bloom" : ""} />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mb-1 mt-9 flex items-center justify-between pl-3">
            <h2 className="font-semibold">Playlists</h2>
            <IconButton label="New playlist" onClick={() => openPlaylists(null)}>
              <Plus size={18} />
            </IconButton>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {playlists.map((list) => (
              <li key={list.id}>
                <Link
                  href={`/playlist/${list.id}`}
                  aria-current={pathname === `/playlist/${list.id}` ? "page" : undefined}
                  className="block truncate rounded-lg px-3 py-2 text-sage hover:text-dune aria-[current=page]:text-dune"
                >
                  {list.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <main id="main" ref={mainRef} tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto outline-none">
          {children}
        </main>
      </div>
      <PlayerBar onExpand={() => setExpanded(true)} />
      <nav
        aria-label="Main"
        className="grid shrink-0 grid-cols-3 border-t border-ridge bg-mesa pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item) ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold ${
              isActive(item) ? "text-dune" : "text-sage"
            }`}
          >
            <item.icon size={22} className={isActive(item) ? "text-bloom" : ""} />
            {item.label}
          </Link>
        ))}
      </nav>
      <NowPlaying open={expanded} onClose={() => setExpanded(false)} />
    </div>
  );
}
