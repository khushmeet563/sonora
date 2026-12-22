"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { primaryButton, quietButton } from "@/components/styles";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="page max-w-xl pt-16">
      <h1 className="horizon text-3xl md:text-4xl">The music did not load</h1>
      <p className="mt-4 text-lg text-sage">
        Epidemic Sound could not be reached, or the API key is missing or wrong. Your own files
        and playlists still work.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButton}
          onClick={() =>
            startTransition(() => {
              router.refresh();
              reset();
            })
          }
        >
          Try again
        </button>
        <Link href="/library" className={quietButton}>
          Go to library
        </Link>
      </div>
    </div>
  );
}
