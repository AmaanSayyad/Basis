/** App chain modes: Base stock-pair desk vs Solana Jupiter desk. */

export type ChainMode = "base" | "solana";

export const SOLANA_NATIVE_MINT =
  "So11111111111111111111111111111111111111112" as const;

/** Rough base58 mint / pubkey check (32–44 chars, no 0x). */
export function isSolanaAddress(value: string): boolean {
  const v = value.trim();
  if (!v || v.startsWith("0x") || v.startsWith("0X")) return false;
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v);
}

export function isEvmAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

/** Normalize wallet / token id for storage keys. Never lowercase Solana base58. */
export function normalizeAddress(address: string, chain: ChainMode): string {
  const a = address.trim();
  if (chain === "solana") return a;
  return a.toLowerCase();
}

export function explorerTxUrl(txHash: string, chain: ChainMode): string {
  if (chain === "solana") return `https://solscan.io/tx/${txHash}`;
  return `https://basescan.org/tx/${txHash}`;
}

export function explorerAddressUrl(address: string, chain: ChainMode): string {
  if (chain === "solana") return `https://solscan.io/account/${address}`;
  return `https://basescan.org/address/${address}`;
}

export function explorerTokenUrl(address: string, chain: ChainMode): string {
  if (chain === "solana") return `https://solscan.io/token/${address}`;
  return `https://basescan.org/token/${address}`;
}

/** Derive mode from AppKit CAIP network id / name. */
export function chainModeFromNetwork(input?: {
  caipNetworkId?: string | number | null;
  name?: string | null;
  chainId?: string | number | null;
}): ChainMode {
  const id = String(input?.caipNetworkId ?? "").toLowerCase();
  const name = String(input?.name ?? "").toLowerCase();
  const chainId = String(input?.chainId ?? "").toLowerCase();
  if (
    id.includes("solana") ||
    name.includes("solana") ||
    chainId.includes("solana") ||
    chainId === "mainnet-beta"
  ) {
    return "solana";
  }
  return "base";
}
