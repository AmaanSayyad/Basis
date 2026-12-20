import { PublicKey } from "@solana/web3.js";
import { ACCOUNT_DISC, SECONDS_PER_YEAR } from "@/lib/staking/constants";

export type StakeConfig = {
  authority: PublicKey;
  mint: PublicKey;
  stakeVault: PublicKey;
  rewardVault: PublicKey;
  totalStaked: bigint;
  rewardBps: [number, number, number, number, number];
  bump: number;
};

export type UserState = {
  owner: PublicKey;
  nextPositionId: bigint;
  bump: number;
};

export type StakePosition = {
  address: PublicKey;
  owner: PublicKey;
  id: bigint;
  amount: bigint;
  rewardBasis: bigint;
  lockSeconds: bigint;
  startedAt: bigint;
  unlockAt: bigint;
  rewardUntil: bigint;
  rateBps: number;
  rewardPaid: bigint;
  principalReturned: boolean;
  bump: number;
};

function assertDisc(data: Uint8Array, expected: Uint8Array, label: string) {
  if (data.length < 8) throw new Error(`${label} account is too small`);
  for (let i = 0; i < 8; i += 1) {
    if (data[i] !== expected[i]) throw new Error(`${label} discriminator mismatch`);
  }
}

function readPubkey(data: Uint8Array, offset: number): PublicKey {
  return new PublicKey(data.subarray(offset, offset + 32));
}

function readU64(data: Uint8Array, offset: number): bigint {
  let value = 0n;
  for (let i = 7; i >= 0; i -= 1) {
    value = (value << 8n) + BigInt(data[offset + i] ?? 0);
  }
  return value;
}

function readI64(data: Uint8Array, offset: number): bigint {
  const unsigned = readU64(data, offset);
  return unsigned >= 1n << 63n ? unsigned - (1n << 64n) : unsigned;
}

function readU16(data: Uint8Array, offset: number): number {
  return (data[offset] ?? 0) + ((data[offset + 1] ?? 0) << 8);
}

export function decodeConfig(data: Uint8Array): StakeConfig {
  assertDisc(data, ACCOUNT_DISC.config, "Config");
  return {
    authority: readPubkey(data, 8),
    mint: readPubkey(data, 40),
    stakeVault: readPubkey(data, 72),
    rewardVault: readPubkey(data, 104),
    totalStaked: readU64(data, 136),
    rewardBps: [
      readU16(data, 144),
      readU16(data, 146),
      readU16(data, 148),
      readU16(data, 150),
      readU16(data, 152),
    ],
    bump: data[154] ?? 0,
  };
}

export function decodeUserState(data: Uint8Array): UserState {
  assertDisc(data, ACCOUNT_DISC.userState, "UserState");
  return {
    owner: readPubkey(data, 8),
    nextPositionId: readU64(data, 40),
    bump: data[48] ?? 0,
  };
}

export function decodePosition(
  address: PublicKey,
  data: Uint8Array,
): StakePosition {
  assertDisc(data, ACCOUNT_DISC.position, "Position");
  return {
    address,
    owner: readPubkey(data, 8),
    id: readU64(data, 40),
    amount: readU64(data, 48),
    rewardBasis: readU64(data, 56),
    lockSeconds: readI64(data, 64),
    startedAt: readI64(data, 72),
    unlockAt: readI64(data, 80),
    rewardUntil: readI64(data, 88),
    rateBps: readU16(data, 96),
    rewardPaid: readU64(data, 98),
    principalReturned: (data[106] ?? 0) === 1,
    bump: data[107] ?? 0,
  };
}

export function accruedReward(position: StakePosition, now: bigint): bigint {
  if (position.rateBps === 0 || position.rewardBasis === 0n) return 0n;
  let end = now;
  if (position.rewardUntil > 0n) end = position.rewardUntil;
  else if (position.lockSeconds !== 0n) {
    end = now < position.unlockAt ? now : position.unlockAt;
  }
  const elapsed = end > position.startedAt ? end - position.startedAt : 0n;
  return (
    (position.rewardBasis * BigInt(position.rateBps) * elapsed) /
    (10_000n * BigInt(SECONDS_PER_YEAR))
  );
}

export function claimableReward(
  position: StakePosition,
  now: bigint,
  rewardVaultBalance: bigint,
): bigint {
  const unpaid = accruedReward(position, now) - position.rewardPaid;
  if (unpaid <= 0n) return 0n;
  return unpaid < rewardVaultBalance ? unpaid : rewardVaultBalance;
}

export function encodeU64(value: bigint): Uint8Array {
  const out = new Uint8Array(8);
  let rest = value;
  for (let i = 0; i < 8; i += 1) {
    out[i] = Number(rest & 0xffn);
    rest >>= 8n;
  }
  return out;
}

export function parseTokenAmount(input: string, decimals: number): bigint | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
  const [whole, frac = ""] = trimmed.split(".");
  if (frac.length > decimals) return null;
  const padded = frac.padEnd(decimals, "0");
  return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(padded || "0");
}

export function formatTokenAmount(raw: bigint, decimals: number, maxFrac = 4): string {
  const base = 10n ** BigInt(decimals);
  const whole = raw / base;
  const frac = raw % base;
  if (frac === 0n) return whole.toString();
  const fracStr = frac.toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${whole.toString()}.${fracStr.slice(0, maxFrac)}`;
}
