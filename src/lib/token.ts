/** Address helpers for wallet / contract display. */

export function shortCa(address: string, left = 6, right = 4): string {
  if (address.length < left + right + 2) return address;
  return `${address.slice(0, left + 2)}…${address.slice(-right)}`;
}
