import { PublicKey } from "@solana/web3.js";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  STAKE_MINT,
  STAKE_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
} from "@/lib/staking/constants";
import { encodeU64 } from "@/lib/staking/codec";

export function configPda(mint: PublicKey = STAKE_MINT): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("config"), mint.toBuffer()],
    STAKE_PROGRAM_ID,
  )[0];
}

export function rewardVaultPda(mint: PublicKey = STAKE_MINT): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("reward-vault"), mint.toBuffer()],
    STAKE_PROGRAM_ID,
  )[0];
}

export function userStatePda(owner: PublicKey): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("user"), owner.toBuffer()],
    STAKE_PROGRAM_ID,
  )[0];
}

export function positionPda(owner: PublicKey, id: bigint): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("position"), owner.toBuffer(), Buffer.from(encodeU64(id))],
    STAKE_PROGRAM_ID,
  )[0];
}

export function associatedTokenAddress(
  mint: PublicKey,
  owner: PublicKey,
  tokenProgram: PublicKey = TOKEN_2022_PROGRAM_ID,
): PublicKey {
  return PublicKey.findProgramAddressSync(
    [owner.toBuffer(), tokenProgram.toBuffer(), mint.toBuffer()],
    ASSOCIATED_TOKEN_PROGRAM_ID,
  )[0];
}
