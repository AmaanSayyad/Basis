import * as anchor from "@coral-xyz/anchor";
import { Program, BN } from "@coral-xyz/anchor";
import { expect } from "chai";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
  createMint,
  getAccount,
  getAssociatedTokenAddressSync,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import { Keypair, PublicKey, SystemProgram } from "@solana/web3.js";
import { Staking } from "../target/types/staking";

const DECIMALS = 6;
const STAKE_AMOUNT = new BN(20_000_000_000); // 20,000 tokens
const FUND_AMOUNT = new BN(5_000_000_000);
const LOCK_7D = 7 * 24 * 60 * 60;

describe("staking", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.staking as Program<Staking>;
  const payer = (provider.wallet as anchor.Wallet).payer;

  const mintKeypair = Keypair.generate();
  let mint: PublicKey;
  let config: PublicKey;
  let stakeVault: PublicKey;
  let rewardVault: PublicKey;
  let ownerAta: PublicKey;
  let userState: PublicKey;

  const ata = (owner: PublicKey) =>
    getAssociatedTokenAddressSync(
      mint,
      owner,
      true,
      TOKEN_2022_PROGRAM_ID,
      ASSOCIATED_TOKEN_PROGRAM_ID,
    );

  before(async () => {
    mint = await createMint(
      provider.connection,
      payer,
      payer.publicKey,
      null,
      DECIMALS,
      mintKeypair,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );

    [config] = PublicKey.findProgramAddressSync(
      [Buffer.from("config"), mint.toBuffer()],
      program.programId,
    );
    stakeVault = ata(config);
    [rewardVault] = PublicKey.findProgramAddressSync(
      [Buffer.from("reward-vault"), mint.toBuffer()],
      program.programId,
    );
    [userState] = PublicKey.findProgramAddressSync(
      [Buffer.from("user"), payer.publicKey.toBuffer()],
      program.programId,
    );

    const ownerAccount = await getOrCreateAssociatedTokenAccount(
      provider.connection,
      payer,
      mint,
      payer.publicKey,
      false,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    ownerAta = ownerAccount.address;
    await mintTo(
      provider.connection,
      payer,
      mint,
      ownerAta,
      payer,
      BigInt(STAKE_AMOUNT.toString()) * 4n + BigInt(FUND_AMOUNT.toString()),
      [],
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
  });

  it("initializes the vault with zero reward rates", async () => {
    await program.methods
      .initialize()
      .accounts({
        authority: payer.publicKey,
        mint,
        config,
        stakeVault,
        rewardVault,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const state = await program.account.config.fetch(config);
    expect(state.authority.toBase58()).to.equal(payer.publicKey.toBase58());
    expect(state.mint.toBase58()).to.equal(mint.toBase58());
    expect(state.totalStaked.toNumber()).to.equal(0);
    expect(state.rewardBps).to.deep.equal([0, 0, 0, 0, 0]);

    const vault = await getAccount(
      provider.connection,
      stakeVault,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    expect(vault.owner.toBase58()).to.equal(config.toBase58());
    expect(vault.amount).to.equal(0n);
  });

  it("stakes into the program vault and keeps a 7 day lock", async () => {
    const before = await getAccount(
      provider.connection,
      ownerAta,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    const [position] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("position"),
        payer.publicKey.toBuffer(),
        new BN(0).toArrayLike(Buffer, "le", 8),
      ],
      program.programId,
    );

    await program.methods
      .stake(STAKE_AMOUNT, 0)
      .accounts({
        owner: payer.publicKey,
        config,
        userState,
        position,
        mint,
        ownerAta,
        stakeVault,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const staked = await program.account.position.fetch(position);
    expect(staked.amount.toString()).to.equal(STAKE_AMOUNT.toString());
    expect(staked.lockSeconds.toNumber()).to.equal(LOCK_7D);
    expect(staked.principalReturned).to.equal(false);

    const vault = await getAccount(
      provider.connection,
      stakeVault,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    expect(vault.amount.toString()).to.equal(STAKE_AMOUNT.toString());

    try {
      await program.methods
        .unstake()
        .accounts({
          owner: payer.publicKey,
          config,
          position,
          mint,
          ownerAta,
          stakeVault,
          rewardVault,
          tokenProgram: TOKEN_2022_PROGRAM_ID,
        })
        .rpc();
      expect.fail("locked unstake should fail");
    } catch (err) {
      expect(String(err)).to.match(/StillLocked|still locked/i);
    }

    const stillLocked = await getAccount(
      provider.connection,
      stakeVault,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    expect(stillLocked.amount.toString()).to.equal(STAKE_AMOUNT.toString());
  });

  it("rejects unstake while a lock is active", async () => {
    const user = await program.account.userState.fetch(userState);
    const [position] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("position"),
        payer.publicKey.toBuffer(),
        user.nextPositionId.toArrayLike(Buffer, "le", 8),
      ],
      program.programId,
    );

    await program.methods
      .stake(STAKE_AMOUNT, 1)
      .accounts({
        owner: payer.publicKey,
        config,
        userState,
        position,
        mint,
        ownerAta,
        stakeVault,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const staked = await program.account.position.fetch(position);
    expect(staked.lockSeconds.toNumber()).to.equal(30 * 24 * 60 * 60);

    try {
      await program.methods
        .unstake()
        .accounts({
          owner: payer.publicKey,
          config,
          position,
          mint,
          ownerAta,
          stakeVault,
          rewardVault,
          tokenProgram: TOKEN_2022_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
      expect.fail("locked unstake should fail");
    } catch (err) {
      const message = String(err);
      expect(message).to.match(/StillLocked|still locked/i);
    }

    const vault = await getAccount(
      provider.connection,
      stakeVault,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    expect(vault.amount.toString()).to.equal(STAKE_AMOUNT.muln(2).toString());
  });

  it("pays funded rewards from the reward vault", async () => {
    await program.methods
      .setRewardBps([18_250, 18_250, 18_250, 18_250, 18_250])
      .accounts({
        authority: payer.publicKey,
        config,
      })
      .rpc();

    await program.methods
      .fundRewards(FUND_AMOUNT)
      .accounts({
        funder: payer.publicKey,
        config,
        mint,
        funderAta: ownerAta,
        rewardVault,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
      })
      .rpc();

    const user = await program.account.userState.fetch(userState);
    const [position] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("position"),
        payer.publicKey.toBuffer(),
        user.nextPositionId.toArrayLike(Buffer, "le", 8),
      ],
      program.programId,
    );

    await program.methods
      .stake(STAKE_AMOUNT, 0)
      .accounts({
        owner: payer.publicKey,
        config,
        userState,
        position,
        mint,
        ownerAta,
        stakeVault,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    await new Promise((resolve) => setTimeout(resolve, 2500));

    const before = await getAccount(
      provider.connection,
      ownerAta,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    const rewardBefore = await getAccount(
      provider.connection,
      rewardVault,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );

    await program.methods
      .claim()
      .accounts({
        owner: payer.publicKey,
        config,
        position,
        mint,
        ownerAta,
        rewardVault,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const after = await getAccount(
      provider.connection,
      ownerAta,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    const rewardAfter = await getAccount(
      provider.connection,
      rewardVault,
      undefined,
      TOKEN_2022_PROGRAM_ID,
    );
    const paid = after.amount - before.amount;
    expect(paid > 0n).to.equal(true);
    expect(rewardBefore.amount - rewardAfter.amount).to.equal(paid);

    const claimed = await program.account.position.fetch(position);
    expect(claimed.rewardPaid.toString()).to.equal(paid.toString());
    expect(claimed.amount.toString()).to.equal(STAKE_AMOUNT.toString());
  });

  it("does not expose a principal withdrawal for the authority", async () => {
    const idlNames = program.idl.instructions.map((ix) => ix.name);
    expect(idlNames).to.deep.equal([
      "claim",
      "fundRewards",
      "initialize",
      "setRewardBps",
      "stake",
      "unstake",
    ]);
  });
});
