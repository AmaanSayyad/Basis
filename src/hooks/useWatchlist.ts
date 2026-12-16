"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "basis.watchlist.v1";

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
      const key = id.toLowerCase();
      persist(
        ids.includes(key) ? ids.filter((x) => x !== key) : [...ids, key],
      );
    },
    [ids, persist],
  );

  const has = useCallback(
    (id: string) => ids.includes(id.toLowerCase()),
    [ids],
  );

  return { ids, toggle, has };
}
