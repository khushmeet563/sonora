"use client";

import { useState } from "react";
import { Ridge } from "@/components/Ridge";
import { primaryButton } from "@/components/styles";
import { getJson } from "@/lib/api";

const HILLS = Array.from({ length: 200 }, (_, i) =>
  Math.abs(Math.sin(i / 17) * 0.5 + Math.sin(i / 7) * 0.22 + Math.sin(i / 41) * 0.3),
);

export default function UnlockPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const unlock = async () => {
    setBusy(true);
    setError(null);
    try {
      await getJson("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      // A full load, so that nothing cached before unlocking is reused.
      window.location.assign("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  };

  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 pb-40">
      <Ridge peaks={HILLS} far className="absolute inset-x-0 bottom-0 -z-10 h-52 w-full" />
      <form
        className="w-full max-w-sm"
        onSubmit={(e) => {
          e.preventDefault();
          void unlock();
        }}
      >
        <h1 className="horizon text-5xl">Sonora</h1>
        <label htmlFor="code" className="mb-2 mt-8 block text-sage">
          Access code
        </label>
        <input
          id="code"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value)}
          aria-describedby={error ? "code-error" : undefined}
          className="h-12 w-full rounded-full bg-mesa px-5"
        />
        {error && (
          <p id="code-error" role="alert" className="mt-3 text-marigold">
            {error}
          </p>
        )}
        <button type="submit" disabled={!code || busy} className={`mt-5 w-full ${primaryButton}`}>
          Open Sonora
        </button>
      </form>
    </main>
  );
}
