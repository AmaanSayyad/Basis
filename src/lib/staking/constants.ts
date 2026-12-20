import { PublicKey } from "@solana/web3.js";
import { TOKEN_CA } from "@/lib/links";
import idl from "@/lib/staking/idl.json";

export const STAKE_PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_STAKE_PROGRAM_ID || idl.address,
);

export const STAKE_MINT = new PublicKey(
  process.env.NEXT_PUBLIC_STAKE_MINT || TOKEN_CA,
);

export const STAKE_DECIMALS = 6;

export const TOKEN_2022_PROGRAM_ID = new PublicKey(
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
);

export const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey(
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
);

/** OpenGap term yields. On-chain rate is 182.50% yearly so each lock accrues that yield. */
export const STAKE_REWARD_BPS = 18_250;

export const STAKE_TERMS = [
  { id: 0, label: "7 days", lockLabel: "3.5% APY", lockSeconds: 7 * 24 * 60 * 60, rewardBps: 350 },
  { id: 1, label: "30 days", lockLabel: "15% APY", lockSeconds: 30 * 24 * 60 * 60, rewardBps: 1_500 },
  { id: 2, label: "90 days", lockLabel: "45% APY", lockSeconds: 90 * 24 * 60 * 60, rewardBps: 4_500 },
  { id: 3, label: "180 days", lockLabel: "90% APY", lockSeconds: 180 * 24 * 60 * 60, rewardBps: 9_000 },
  { id: 4, label: "360 days", lockLabel: "180% APY", lockSeconds: 360 * 24 * 60 * 60, rewardBps: 18_000 },
] as const;

export type StakeTermId = (typeof STAKE_TERMS)[number]["id"];

export const IX = {
  stake: Uint8Array.from([206, 176, 202, 18, 200, 209, 179, 108]),
  unstake: Uint8Array.from([90, 95, 107, 42, 205, 124, 50, 225]),
  claim: Uint8Array.from([62, 198, 214, 193, 213, 159, 108, 210]),
} as const;

export const ACCOUNT_DISC = {
  config: Uint8Array.from([155, 12, 170, 224, 30, 250, 204, 130]),
  position: Uint8Array.from([170, 188, 143, 228, 122, 64, 247, 208]),
  userState: Uint8Array.from([72, 177, 85, 249, 76, 167, 186, 126]),
} as const;

export const SECONDS_PER_YEAR = 365 * 24 * 60 * 60;
