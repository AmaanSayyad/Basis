import { promises as fs } from "fs";
import path from "path";
import type { BasisPair } from "./types";

const CACHE_PATH = path.join(process.cwd(), ".cache", "o1-pairs.json");

type DiskCache = {
  at: number;
  sort: string;
  pairs: BasisPair[];
  nextCursor?: string;
};

let memory: DiskCache | null = null;

export async function readPairsDiskCache(
  sort: string,
): Promise<DiskCache | null> {
  if (memory && memory.sort === sort) return memory;
  try {
    const raw = await fs.readFile(CACHE_PATH, "utf8");
    const parsed = JSON.parse(raw) as DiskCache;
    if (parsed?.pairs?.length) {
      memory = parsed;
      return parsed;
    }
  } catch {
    /* miss */
  }
  return null;
}

export async function writePairsDiskCache(entry: DiskCache): Promise<void> {
  memory = entry;
  try {
    await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
    await fs.writeFile(CACHE_PATH, JSON.stringify(entry), "utf8");
  } catch {
    /* non-fatal */
  }
}
