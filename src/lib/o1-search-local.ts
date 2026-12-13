import type { BasisPair } from "./types";
import { FALLBACK_PAIRS } from "./o1-fallback";
import { readPairsDiskCache } from "./o1-pairs-cache";

const ADDR_RE = /^0x[a-fA-F0-9]{40}$/i;
const HEX_RE = /^0x([a-fA-F0-9]+)$/i;

/** Valid 0x+40hex, or null if not an address-shaped query. */
export function normalizeContractQuery(raw: string): {
  exact: string | null;
  candidates: string[];
  invalidLength: boolean;
} {
  const q = raw.trim();
  if (ADDR_RE.test(q)) {
    return { exact: q, candidates: [q], invalidLength: false };
  }

  const m = q.match(HEX_RE);
  if (!m) {
    return { exact: null, candidates: [], invalidLength: false };
  }

  const hex = m[1];
  if (hex.length === 40) {
    const a = `0x${hex}`;
    return { exact: a, candidates: [a], invalidLength: false };
  }

  // Overlong paste (extra zero in Coinbase-style padding) — try dropping zeros.
  if (hex.length > 40 && hex.length <= 44) {
    const excess = hex.length - 40;
    const out = new Set<string>();
    const walk = (i: number, left: number, acc: string) => {
      if (left === 0) {
        out.add(`0x${acc}${hex.slice(i)}`);
        return;
      }
      if (hex.length - i < left) return;
      if (hex[i] === "0") walk(i + 1, left - 1, acc);
      walk(i + 1, left, acc + hex[i]);
    };
    walk(0, excess, "");
    return {
      exact: null,
      candidates: [...out].slice(0, 48),
      invalidLength: true,
    };
  }

  if (hex.length < 40) {
    return {
      exact: null,
      candidates: [`0x${hex.padStart(40, "0")}`],
      invalidLength: true,
    };
  }

  return { exact: null, candidates: [], invalidLength: true };
}

function haystack(p: BasisPair): string {
  return [
    p.address,
    p.stockAddress,
    p.symbol,
    p.name,
    p.stockSymbol,
    p.id,
  ]
    .join(" ")
    .toLowerCase();
}

/** Filter known pairs by symbol / name / launch CA / quote stock CA. */
export function filterPairsLocally(
  pairs: BasisPair[],
  q: string,
  addressCandidates: string[] = [],
): BasisPair[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];

  const addrs = new Set(
    addressCandidates.map((a) => a.toLowerCase()).filter(Boolean),
  );
  if (ADDR_RE.test(query)) addrs.add(query);

  const hits: BasisPair[] = [];
  for (const p of pairs) {
    const launch = p.address.toLowerCase();
    const stock = p.stockAddress.toLowerCase();
    if (addrs.size && (addrs.has(launch) || addrs.has(stock))) {
      hits.push(p);
      continue;
    }
    if (addrs.size && ADDR_RE.test(query)) continue;
    if (haystack(p).includes(query)) hits.push(p);
  }
  return hits;
}

/** Merge memory disk cache + fallback for offline / rate-limited search. */
export async function loadSearchablePairs(): Promise<BasisPair[]> {
  const byId = new Map<string, BasisPair>();
  const push = (rows: BasisPair[]) => {
    for (const p of rows) {
      const id = p.address.toLowerCase();
      if (!byId.has(id)) byId.set(id, p);
    }
  };

  const disk = await readPairsDiskCache("trending");
  if (disk?.pairs?.length) push(disk.pairs);
  const newest = await readPairsDiskCache("newest");
  if (newest?.pairs?.length) push(newest.pairs);
  push(FALLBACK_PAIRS);

  return [...byId.values()];
}
