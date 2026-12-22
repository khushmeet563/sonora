import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import { UiProvider } from "@/components/UiProvider";
import { PlayerProvider } from "@/lib/player/PlayerContext";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <PlayerProvider>
      <UiProvider>
        <Shell>{children}</Shell>
      </UiProvider>
    </PlayerProvider>
  );
}
