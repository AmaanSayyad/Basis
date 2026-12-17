#!/usr/bin/env node
/**
 * Tiny Solana mainnet Jupiter buy → sell smoke test.
 *
 * Usage (key NEVER committed):
 *   SOLANA_TEST_KEY=<base58-or-json-array> npx tsx scripts/solana-smoke-swap.mjs
 *   # or: source .env.solana.local && node scripts/solana-smoke-swap.mjs
 *
 * Default size ~0.002 SOL. Override with SMOKE_SOL_LAMPORTS.
 * Default mint: USDC (liquid). Override with SMOKE_MINT.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  Connection,
  Keypair,
  VersionedTransaction,
} from "@solana/web3.js";
import bs58 from "bs58";

const WSOL = "So11111111111111111111111111111111111111112";
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const JUP = "https://lite-api.jup.ag/swap/v1";
const RPC =
  process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

function loadDotEnvLocal() {
  const p = resolve(process.cwd(), ".env.solana.local");
  if (!existsSync(p)) return;
  const text = readFileSync(p, "utf8");
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!process.env[k]) process.env[k] = v;
  }
}

function parseKey(raw) {
  const s = raw.trim();
  if (s.startsWith("[")) {
    const arr = JSON.parse(s);
    return Keypair.fromSecretKey(Uint8Array.from(arr));
  }
  const bytes = bs58.decode(s);
  if (bytes.length !== 64) {
    throw new Error(
      `Secret key decoded to ${bytes.length} bytes (need 64). Use JSON byte array form.`,
    );
  }
  return Keypair.fromSecretKey(bytes);
}

async function jupQuote({ inputMint, outputMint, amount, slippageBps }) {
  const params = new URLSearchParams({
    inputMint,
    outputMint,
    amount: String(amount),
    slippageBps: String(slippageBps),
  });
  const res = await fetch(`${JUP}/quote?${params}`);
  if (!res.ok) {
    throw new Error(`Quote ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return res.json();
}

async function jupSwap(quote, userPublicKey) {
  const res = await fetch(`${JUP}/swap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      quoteResponse: quote,
      userPublicKey,
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: "auto",
    }),
  });
  if (!res.ok) {
    throw new Error(`Swap ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return res.json();
}

async function sendVersioned(connection, kp, swapTransaction) {
  const buf = Buffer.from(swapTransaction, "base64");
  const tx = VersionedTransaction.deserialize(buf);
  tx.sign([kp]);
  const sig = await connection.sendRawTransaction(tx.serialize(), {
    skipPreflight: false,
    maxRetries: 3,
  });
  const latest = await connection.getLatestBlockhash("confirmed");
  await connection.confirmTransaction(
    { signature: sig, ...latest },
    "confirmed",
  );
  return sig;
}

async function main() {
  loadDotEnvLocal();
  const keyRaw = process.env.SOLANA_TEST_KEY;
  if (!keyRaw) {
    console.error(
      "Set SOLANA_TEST_KEY (base58 or JSON byte array) or put it in .env.solana.local",
    );
    process.exit(1);
  }

  const kp = parseKey(keyRaw);
  const mint = process.env.SMOKE_MINT || USDC;
  const buyLamports = BigInt(
    process.env.SMOKE_SOL_LAMPORTS || String(2_000_000),
  ); // 0.002 SOL
  const slippageBps = Number(process.env.SMOKE_SLIPPAGE_BPS || "100");

  const connection = new Connection(RPC, "confirmed");
  const bal = await connection.getBalance(kp.publicKey);
  console.log("wallet", kp.publicKey.toBase58());
  console.log("SOL balance", bal / 1e9);
  console.log("buy mint", mint, "lamports", buyLamports.toString());

  if (bal < Number(buyLamports) + 5_000_000) {
    console.error("Insufficient SOL for tiny buy + fees (need ~0.007+ SOL)");
    process.exit(1);
  }

  // BUY: SOL → mint
  console.log("\n— quote buy —");
  const buyQuote = await jupQuote({
    inputMint: WSOL,
    outputMint: mint,
    amount: buyLamports.toString(),
    slippageBps,
  });
  console.log("outAmount", buyQuote.outAmount);
  const buyBuilt = await jupSwap(buyQuote, kp.publicKey.toBase58());
  const buySig = await sendVersioned(
    connection,
    kp,
    buyBuilt.swapTransaction,
  );
  console.log("buy sig", buySig);
  console.log("solscan", `https://solscan.io/tx/${buySig}`);

  // Wait a beat for token account
  await new Promise((r) => setTimeout(r, 2500));

  const outAmt = BigInt(buyQuote.outAmount);
  // Sell ~95% back to leave dust / avoid rounding issues
  const sellAmt = (outAmt * 95n) / 100n;
  if (sellAmt <= 0n) {
    console.log("Nothing to sell back");
    return;
  }

  console.log("\n— quote sell —");
  const sellQuote = await jupQuote({
    inputMint: mint,
    outputMint: WSOL,
    amount: sellAmt.toString(),
    slippageBps,
  });
  console.log("outAmount (lamports)", sellQuote.outAmount);
  const sellBuilt = await jupSwap(sellQuote, kp.publicKey.toBase58());
  const sellSig = await sendVersioned(
    connection,
    kp,
    sellBuilt.swapTransaction,
  );
  console.log("sell sig", sellSig);
  console.log("solscan", `https://solscan.io/tx/${sellSig}`);

  const balAfter = await connection.getBalance(kp.publicKey);
  console.log("\nSOL balance after", balAfter / 1e9);
  console.log("done");
  // Remind: key used in chat is compromised - drain to a new wallet.
  console.log(
    "\nSECURITY: If this key was ever pasted in chat, move remaining funds to a new wallet and abandon it.",
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
