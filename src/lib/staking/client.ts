import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  type AccountMeta,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  getAccount,
  getMint,
} from "@solana/spl-token";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  IX,
  STAKE_MINT,
  STAKE_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
} from "@/lib/staking/constants";
import {
  claimableReward,
  decodeConfig,
  decodePosition,
  decodeUserState,
  encodeU64,
  type StakeConfig,
  type StakePosition,
} from "@/lib/staking/codec";
import {
  associatedTokenAddress,
  configPda,
  positionPda,
  rewardVaultPda,
  userStatePda,
} from "@/lib/staking/pdas";

export type StakeSnapshot = {
  programLive: boolean;
  configLive: boolean;
  mintLive: boolean;
  tokenProgram: PublicKey;
  decimals: number;
  config: StakeConfig | null;
  rewardVaultBalance: bigint;
  stakeVaultBalance: bigint;
  walletBalance: bigint;
  positions: Array<StakePosition & { claimable: bigint }>;
  totalStakedByUser: bigint;
  totalClaimable: bigint;
};

export function stakeRpcUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
    "https://solana-rpc.publicnode.com"
  );
}

function meta(pubkey: PublicKey, isSigner: boolean, isWritable: boolean): AccountMeta {
  return { pubkey, isSigner, isWritable };
}

async function tokenProgramForMint(
  connection: Connection,
  mint: PublicKey,
): Promise<PublicKey> {
  const info = await connection.getAccountInfo(mint);
  if (!info) return TOKEN_2022_PROGRAM_ID;
  return info.owner;
}

export async function loadStakeSnapshot(
  connection: Connection,
  owner?: PublicKey | null,
): Promise<StakeSnapshot> {
  const mint = STAKE_MINT;
  const configKey = configPda(mint);
  const rewardKey = rewardVaultPda(mint);
  const [programInfo, configInfo, mintInfo, rewardInfo] = await Promise.all([
    connection.getAccountInfo(STAKE_PROGRAM_ID),
    connection.getAccountInfo(configKey),
    connection.getAccountInfo(mint),
    connection.getAccountInfo(rewardKey),
  ]);

  const programLive = Boolean(programInfo?.executable);
  const mintLive = Boolean(mintInfo);
  const tokenProgram = mintInfo?.owner ?? TOKEN_2022_PROGRAM_ID;
  let decimals = 6;
  if (mintInfo) {
    try {
      const mintAccount = await getMint(connection, mint, "confirmed", tokenProgram);
      decimals = mintAccount.decimals;
    } catch {
      decimals = 6;
    }
  }

  let config: StakeConfig | null = null;
  if (configInfo?.data) {
    config = decodeConfig(configInfo.data);
  }

  let rewardVaultBalance = 0n;
  let stakeVaultBalance = 0n;
  if (config) {
    const [rewardVault, stakeVault] = await Promise.all([
      rewardInfo
        ? getAccount(connection, config.rewardVault, "confirmed", tokenProgram).catch(
            () => null,
          )
        : Promise.resolve(null),
      getAccount(connection, config.stakeVault, "confirmed", tokenProgram).catch(
        () => null,
      ),
    ]);
    rewardVaultBalance = rewardVault?.amount ?? 0n;
    stakeVaultBalance = stakeVault?.amount ?? 0n;
  }

  let walletBalance = 0n;
  const positions: Array<StakePosition & { claimable: bigint }> = [];
  if (owner && mintLive) {
    const ownerAta = associatedTokenAddress(mint, owner, tokenProgram);
    const ata = await getAccount(
      connection,
      ownerAta,
      "confirmed",
      tokenProgram,
    ).catch(() => null);
    walletBalance = ata?.amount ?? 0n;

    const userInfo = await connection.getAccountInfo(userStatePda(owner));
    if (userInfo?.data) {
      const user = decodeUserState(userInfo.data);
      const ids = Array.from({ length: Number(user.nextPositionId) }, (_, i) =>
        BigInt(i),
      );
      const keys = ids.map((id) => positionPda(owner, id));
      const infos = keys.length
        ? await connection.getMultipleAccountsInfo(keys)
        : [];
      const now = BigInt(Math.floor(Date.now() / 1000));
      infos.forEach((info, index) => {
        if (!info?.data) return;
        const position = decodePosition(keys[index], info.data);
        positions.push({
          ...position,
          claimable: claimableReward(position, now, rewardVaultBalance),
        });
      });
    }
  }

  const totalStakedByUser = positions.reduce(
    (sum, position) => sum + (position.principalReturned ? 0n : position.amount),
    0n,
  );
  const totalClaimable = positions.reduce(
    (sum, position) => sum + position.claimable,
    0n,
  );

  return {
    programLive,
    configLive: Boolean(config),
    mintLive,
    tokenProgram,
    decimals,
    config,
    rewardVaultBalance,
    stakeVaultBalance,
    walletBalance,
    positions,
    totalStakedByUser,
    totalClaimable,
  };
}

function stakeInstruction(input: {
  owner: PublicKey;
  amount: bigint;
  term: number;
  nextPositionId: bigint;
  tokenProgram: PublicKey;
}): TransactionInstruction {
  const mint = STAKE_MINT;
  const config = configPda(mint);
  const data = new Uint8Array(8 + 8 + 1);
  data.set(IX.stake, 0);
  data.set(encodeU64(input.amount), 8);
  data[16] = input.term;
  return new TransactionInstruction({
    programId: STAKE_PROGRAM_ID,
    keys: [
      meta(input.owner, true, true),
      meta(config, false, true),
      meta(userStatePda(input.owner), false, true),
      meta(positionPda(input.owner, input.nextPositionId), false, true),
      meta(mint, false, false),
      meta(associatedTokenAddress(mint, input.owner, input.tokenProgram), false, true),
      meta(associatedTokenAddress(mint, config, input.tokenProgram), false, true),
      meta(input.tokenProgram, false, false),
      meta(SystemProgram.programId, false, false),
    ],
    data: Buffer.from(data),
  });
}

function claimInstruction(input: {
  owner: PublicKey;
  positionId: bigint;
  tokenProgram: PublicKey;
}): TransactionInstruction {
  const mint = STAKE_MINT;
  return new TransactionInstruction({
    programId: STAKE_PROGRAM_ID,
    keys: [
      meta(input.owner, true, true),
      meta(configPda(mint), false, false),
      meta(positionPda(input.owner, input.positionId), false, true),
      meta(mint, false, false),
      meta(associatedTokenAddress(mint, input.owner, input.tokenProgram), false, true),
      meta(rewardVaultPda(mint), false, true),
      meta(input.tokenProgram, false, false),
      meta(ASSOCIATED_TOKEN_PROGRAM_ID, false, false),
      meta(SystemProgram.programId, false, false),
    ],
    data: Buffer.from(IX.claim),
  });
}

function unstakeInstruction(input: {
  owner: PublicKey;
  positionId: bigint;
  tokenProgram: PublicKey;
  stakeVault: PublicKey;
}): TransactionInstruction {
  const mint = STAKE_MINT;
  return new TransactionInstruction({
    programId: STAKE_PROGRAM_ID,
    keys: [
      meta(input.owner, true, true),
      meta(configPda(mint), false, true),
      meta(positionPda(input.owner, input.positionId), false, true),
      meta(mint, false, false),
      meta(associatedTokenAddress(mint, input.owner, input.tokenProgram), false, true),
      meta(input.stakeVault, false, true),
      meta(rewardVaultPda(mint), false, true),
      meta(input.tokenProgram, false, false),
      meta(ASSOCIATED_TOKEN_PROGRAM_ID, false, false),
      meta(SystemProgram.programId, false, false),
    ],
    data: Buffer.from(IX.unstake),
  });
}

async function nextPositionId(
  connection: Connection,
  owner: PublicKey,
): Promise<bigint> {
  const info = await connection.getAccountInfo(userStatePda(owner));
  if (!info?.data) return 0n;
  return decodeUserState(info.data).nextPositionId;
}

export async function buildStakeTransaction(input: {
  connection: Connection;
  owner: PublicKey;
  amount: bigint;
  term: number;
}): Promise<Transaction> {
  const tokenProgram = await tokenProgramForMint(input.connection, STAKE_MINT);
  const ownerAta = associatedTokenAddress(STAKE_MINT, input.owner, tokenProgram);
  const tx = new Transaction();
  tx.add(
    createAssociatedTokenAccountIdempotentInstruction(
      input.owner,
      ownerAta,
      input.owner,
      STAKE_MINT,
      tokenProgram,
      ASSOCIATED_TOKEN_PROGRAM_ID,
    ),
  );
  tx.add(
    stakeInstruction({
      owner: input.owner,
      amount: input.amount,
      term: input.term,
      nextPositionId: await nextPositionId(input.connection, input.owner),
      tokenProgram,
    }),
  );
  return tx;
}

export async function buildClaimTransaction(input: {
  connection: Connection;
  owner: PublicKey;
  positionId: bigint;
}): Promise<Transaction> {
  const tokenProgram = await tokenProgramForMint(input.connection, STAKE_MINT);
  const tx = new Transaction();
  tx.add(
    claimInstruction({
      owner: input.owner,
      positionId: input.positionId,
      tokenProgram,
    }),
  );
  return tx;
}

export async function buildUnstakeTransaction(input: {
  connection: Connection;
  owner: PublicKey;
  positionId: bigint;
  stakeVault: PublicKey;
}): Promise<Transaction> {
  const tokenProgram = await tokenProgramForMint(input.connection, STAKE_MINT);
  const tx = new Transaction();
  tx.add(
    unstakeInstruction({
      owner: input.owner,
      positionId: input.positionId,
      tokenProgram,
      stakeVault: input.stakeVault,
    }),
  );
  return tx;
}

export async function simulateAndSend(input: {
  connection: Connection;
  owner: PublicKey;
  transaction: Transaction;
  send: (tx: Transaction, connection: Connection) => Promise<string>;
}): Promise<string> {
  const { blockhash, lastValidBlockHeight } =
    await input.connection.getLatestBlockhash("confirmed");
  input.transaction.feePayer = input.owner;
  input.transaction.recentBlockhash = blockhash;
  const simulation = await input.connection.simulateTransaction(input.transaction);
  if (simulation.value.err) {
    const logs = simulation.value.logs?.slice(-6).join(" | ") ?? "";
    throw new Error(
      logs
        ? `Simulation failed: ${logs}`
        : "Simulation failed. The staking program rejected this transaction.",
    );
  }
  const signature = await input.send(input.transaction, input.connection);
  await input.connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed",
  );
  return signature;
}
