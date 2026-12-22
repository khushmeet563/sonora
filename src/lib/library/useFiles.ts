"use client";

import { useCallback, useEffect, useState } from "react";
import { library } from "./store";
import { addFiles, listTracks, removeTrack } from "@/lib/providers/local";
import type { Track } from "@/lib/providers/types";

export function useFiles() {
  const [files, setFiles] = useState<Track[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setFiles(await listTracks());
    } catch {
      setFiles([]);
      setError("This browser is blocking storage, so files cannot be saved here.");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const add = useCallback(
    async (list: File[]) => {
      setAdding(true);
      setError(null);
      try {
        const added = await addFiles(list);
        if (added.length < list.length) {
          setError("Some files were skipped because they are not audio files.");
        }
      } catch {
        setError("There is not enough space on this device to save those files.");
      }
      await refresh();
      setAdding(false);
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: string) => {
      await removeTrack(id);
      library.forget(id);
      await refresh();
    },
    [refresh],
  );

  return { files, adding, error, add, remove };
}
