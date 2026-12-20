"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "basis.watchlist.v1";

/** Base ids are case-insensitive. Solana mints keep their original case. */
function watchKey(id: string) {
  const value = id.trim();
  return value.startsWith("0x") || value.startsWith("0X")
    ? value.toLowerCase()
    : value;
}

export function useWatchlist() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setIds(JSON.parse(raw) as string[]);
    } catch {
      /* ignore */
    }
  }, []);

  const persist = useCallback((next: string[]) => {
    setIds(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const toggle = useCallback(
    (id: string) => {
      const key = watchKey(id);
      persist(
        ids.includes(key) ? ids.filter((x) => x !== key) : [...ids, key],
      );
    },
    [ids, persist],
  );

  const has = useCallback(
    (id: string) => ids.includes(watchKey(id)),
    [ids],
  );

  return { ids, toggle, has };
}
