/**
 * Live BasisBrown project token on Base (o1 Launchpad · NVDAc pair).
 * Verified via DexScreener + launch.o1.exchange Dec 13 2026.
 */

export const BASIS_TOKEN = {
  name: "Basis",
  symbol: "BasisBrown",
  /** Checksummed ERC-20 on Base */
  address: "0xA96D5C8654E87fDed770D472A719312298445801" as const,
  chainId: 8453 as const,
  /** Uniswap v4 pool id / pair address (DexScreener) */
  poolAddress:
    "0x17ef1249c8ad9f6b5fac6033432f85ebc86f3c77ef527593c6fb65d5155cc25a" as const,
  quoteSymbol: "NVDAc",
  quoteName: "NVIDIA Corporation",
  quoteAddress: "0xb20000000000000000000078ee7ce2fE4908108C" as const,
} as const;

export const BASIS_TOKEN_CA = BASIS_TOKEN.address;

export function shortCa(
  address: string = BASIS_TOKEN_CA,
  left = 6,
  right = 4,
): string {
  if (address.length < left + right + 2) return address;
  return `${address.slice(0, left + 2)}…${address.slice(-right)}`;
}
