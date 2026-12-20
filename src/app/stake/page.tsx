"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { useAppKit } from "@reown/appkit/react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useStaking } from "@/hooks/useStaking";
import { explorerAddressUrl, explorerTxUrl } from "@/lib/chain-mode";
import {
  TOKEN_DEXSCREENER_URL,
  TOKEN_PAIR,
  TOKEN_SOLSCAN_URL,
  TOKEN_TICKER,
} from "@/lib/links";
import {
  STAKE_PROGRAM_ID,
  STAKE_TERMS,
  type StakeTermId,
} from "@/lib/staking/constants";
import { formatTokenAmount, parseTokenAmount } from "@/lib/staking/codec";
import { cn, shortAddr } from "@/lib/utils";

const DEXSCREENER_EMBED = `https://dexscreener.com/solana/${TOKEN_PAIR}?embed=1&loadChartSettings=0&chartLeftToolbar=0&chartDefaultOnMobile=1&chartTheme=dark&theme=dark&chartStyle=0&chartType=usd&interval=15`;
const PREVIEW_AMOUNT = "1000";

function unlockLabel(unlockAt: bigint, lockSeconds: bigint, now: number): string {
  if (lockSeconds === 0n) return "Flexible";
  if (BigInt(now) >= unlockAt) return "Unlocked";
  const remaining = Number(unlockAt) - now;
  const days = Math.ceil(remaining / 86_400);
  return days <= 1 ? "Unlocks within a day" : `Unlocks in ${days}d`;
}

function termReward(amount: bigint, rewardBps: number): bigint {
  return (amount * BigInt(rewardBps)) / 10_000n;
}

function unlockDate(seconds: number, nowMs: number): string {
  const at = new Date(nowMs + seconds * 1000);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hour24 = at.getHours();
  const hour = hour24 % 12 || 12;
  const minute = String(at.getMinutes()).padStart(2, "0");
  const suffix = hour24 >= 12 ? "PM" : "AM";
  return `${months[at.getMonth()]} ${at.getDate()}, ${at.getFullYear()}, ${hour}:${minute} ${suffix}`;
}

export default function StakePage() {
  const { open } = useAppKit();
  const {
    isSolana,
    isConnected,
    owner,
    snapshot,
    loading,
    error,
    pending,
    lastSignature,
    live,
    refresh,
    stake,
    claim,
    unstake,
    switchToSolana,
  } = useStaking();

  const [term, setTerm] = useState<StakeTermId>(1);
  const [amount, setAmount] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
  }, [term]);

  const decimals = snapshot.decimals;
  const parsed = parseTokenAmount(amount, decimals);
  const preview = parsed && parsed > 0n ? parsed : parseTokenAmount(PREVIEW_AMOUNT, decimals) ?? 0n;
  const now = Math.floor(Date.now() / 1000);
  const rewardsFunded = snapshot.rewardVaultBalance > 0n;
  const anyRate = (snapshot.config?.rewardBps ?? [0, 0, 0, 0, 0]).some((bps) => bps > 0);
  const selectedTerm = STAKE_TERMS[term];
  const selectedReward = termReward(preview, selectedTerm.rewardBps);
  const poolTotal = snapshot.config?.totalStaked ?? snapshot.stakeVaultBalance;

  const canStake = Boolean(
    live &&
      owner &&
      isSolana &&
      parsed &&
      parsed > 0n &&
      parsed <= snapshot.walletBalance &&
      !pending,
  );

  const statusCopy = useMemo(() => {
    if (!snapshot.programLive) {
      return "The staking program is not deployed on this cluster yet. Stake, claim, and unstake stay disabled until the vault is live.";
    }
    if (!snapshot.configLive) {
      return "The staking program is deployed, but the vault has not been initialized.";
    }
    if (!anyRate || !rewardsFunded) {
      return "The vault is live. Term rewards pay from the funded reward vault. Principal stays locked until unlock.";
    }
    return "Pick a term and lock BASISSOL. At unlock, unstake returns principal and the term reward.";
  }, [anyRate, rewardsFunded, snapshot.configLive, snapshot.programLive]);

  function setShare(share: bigint) {
    if (snapshot.walletBalance <= 0n) return;
    const next = (snapshot.walletBalance * share) / 100n;
    setAmount(formatTokenAmount(next, decimals, 6));
  }

  async function onStake() {
    setActionError(null);
    if (!parsed || parsed <= 0n) {
      setActionError("Enter an amount greater than zero.");
      return;
    }
    try {
      await stake(parsed, term);
      setAmount("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Stake failed");
    }
  }

  async function onClaim(id: bigint) {
    setActionError(null);
    try {
      await claim(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Claim failed");
    }
  }

  async function onUnstake(id: bigint) {
    setActionError(null);
    try {
      await unstake(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unstake failed");
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-black text-white">
      <SiteHeader solid />
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 max-w-none">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--base-blue-ui)]">
              Staking
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              Lock {TOKEN_TICKER}. Pick a term.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--gray-60)] sm:text-base lg:whitespace-nowrap">
              7 days 3.5%, 30 days 15%, 90 days 45%, 180 days 90%, 360 days 180%. Principal stays in the program vault until the lock ends.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="btn-ghost text-sm"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-white/[0.03] px-4 py-3 text-sm text-[var(--fog)] lg:flex-row lg:items-center lg:justify-between">
          <p className="leading-relaxed">{statusCopy}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[var(--steel)]">
            <span>Program {shortAddr(STAKE_PROGRAM_ID.toBase58())}</span>
            <a
              href={TOKEN_SOLSCAN_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--base-blue-ui)] hover:text-white"
            >
              {TOKEN_TICKER} mint
              <ExternalLink size={12} />
            </a>
            {snapshot.config?.stakeVault ? (
              <a
                href={explorerAddressUrl(
                  snapshot.config.stakeVault.toBase58(),
                  "solana",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[var(--base-blue-ui)] hover:text-white"
              >
                Pool vault
                <ExternalLink size={12} />
              </a>
            ) : null}
          </div>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            label="Pool total"
            value={
              snapshot.configLive
                ? `${formatTokenAmount(poolTotal, decimals, 6)} ${TOKEN_TICKER}`
                : loading
                  ? "Loading"
                  : "Vault not live"
            }
          />
          <Stat
            label="Wallet"
            value={
              owner
                ? `${formatTokenAmount(snapshot.walletBalance, decimals, 6)} ${TOKEN_TICKER}`
                : "Connect Solana"
            }
          />
          <Stat
            label="Your stake"
            value={`${formatTokenAmount(snapshot.totalStakedByUser, decimals, 6)} ${TOKEN_TICKER}`}
          />
          <Stat
            label="Claimable"
            value={`${formatTokenAmount(snapshot.totalClaimable, decimals, 6)} ${TOKEN_TICKER}`}
          />
        </div>

        <section className="rounded-3xl border border-[var(--line)] bg-white/[0.02] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-lg font-semibold">Choose a lock</h2>
            <p className="text-xs text-[var(--steel)]">
              Preview uses {formatTokenAmount(preview, decimals, 6)} {TOKEN_TICKER}
              {parsed && parsed > 0n ? "" : " until you enter an amount"}
            </p>
          </div>

          <div className="grid gap-2 md:grid-cols-5">
            {STAKE_TERMS.map((item) => {
              const reward = termReward(preview, item.rewardBps);
              const selected = term === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTerm(item.id)}
                  className={cn(
                    "rounded-2xl border px-4 py-4 text-left transition",
                    selected
                      ? "border-[var(--base-blue-ui)] bg-[var(--signal-dim)]"
                      : "border-[var(--line)] bg-black/40 hover:border-[var(--line-strong)]",
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2 md:block">
                    <div className="text-sm font-semibold">{item.label}</div>
                    <div className="font-mono text-sm text-[var(--base-blue-ui)] md:mt-3 md:text-2xl md:font-semibold md:text-white">
                      {item.lockLabel.replace(" APY", "")}
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-[var(--steel)] md:mt-1">
                    Term yield
                  </div>
                  <div className="mt-3 font-mono text-xs text-[var(--fog)]">
                    {formatTokenAmount(preview + reward, decimals, 6)} at unlock
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label className="text-xs uppercase tracking-[0.14em] text-[var(--gray-40)]">
                Amount
              </label>
              <div className="flex gap-1">
                {[
                  ["25%", 25n],
                  ["50%", 50n],
                ].map(([label, share]) => (
                  <button
                    key={label}
                    type="button"
                    className="chip"
                    disabled={!owner || snapshot.walletBalance <= 0n}
                    onClick={() => setShare(share as bigint)}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip"
                  disabled={!owner}
                  onClick={() =>
                    setAmount(formatTokenAmount(snapshot.walletBalance, decimals, 6))
                  }
                >
                  Max
                </button>
              </div>
            </div>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal"
              placeholder="0.00"
              className="h-14 w-full rounded-2xl border border-[var(--line)] bg-black px-4 font-mono text-lg outline-none focus:border-[var(--base-blue-ui)]"
            />
            <div className="mt-3">
              {!isConnected || !owner ? (
                <button
                  type="button"
                  className="btn-signal h-14 w-full"
                  onClick={() => open({ view: "Connect" })}
                >
                  Connect Solana wallet
                </button>
              ) : !isSolana ? (
                <button
                  type="button"
                  className="btn-signal h-14 w-full"
                  onClick={() => void switchToSolana()}
                >
                  Switch to Solana
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-signal h-14 w-full disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!canStake}
                  onClick={() => void onStake()}
                >
                  {pending === "stake" ? "Confirm in wallet" : `Stake ${selectedTerm.label}`}
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              label="You stake"
              value={`${formatTokenAmount(preview, decimals, 6)} ${TOKEN_TICKER}`}
            />
            <Metric
              label="Reward"
              value={`+${formatTokenAmount(selectedReward, decimals, 6)}`}
            />
            <Metric
              label="You receive"
              value={formatTokenAmount(preview + selectedReward, decimals, 6)}
            />
            <Metric
              label="Unlocks"
              value={nowMs ? unlockDate(selectedTerm.lockSeconds, nowMs) : "After the lock"}
            />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--steel)]">
            {selectedTerm.label} lock pays {selectedTerm.lockLabel}. Principal stays in the vault until unlock. Unstake then returns it.
          </p>
        </section>

        <section className="mt-5 rounded-3xl border border-[var(--line)] bg-white/[0.02] p-4 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Your positions</h2>
          {loading && snapshot.positions.length === 0 ? (
            <p className="text-sm text-[var(--steel)]">Loading staking state.</p>
          ) : snapshot.positions.length === 0 ? (
            <p className="text-sm text-[var(--steel)]">
              No open positions for this wallet.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {snapshot.positions.map((position) => {
                const locked =
                  position.lockSeconds > 0n && BigInt(now) < position.unlockAt;
                const matched = STAKE_TERMS.find(
                  (item) => BigInt(item.lockSeconds) === position.lockSeconds,
                );
                return (
                  <li
                    key={position.address.toBase58()}
                    className="rounded-2xl border border-[var(--line)] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold">
                          {formatTokenAmount(position.amount, decimals, 6)}{" "}
                          {TOKEN_TICKER}
                        </div>
                        <div className="mt-1 text-xs text-[var(--steel)]">
                          {matched ? `${matched.label} · ${matched.lockLabel}` : null}
                          {matched ? " · " : null}
                          {unlockLabel(
                            position.unlockAt,
                            position.lockSeconds,
                            now,
                          )}
                          {" · "}
                          Claimable{" "}
                          {formatTokenAmount(position.claimable, decimals, 6)}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-ghost text-sm disabled:opacity-50"
                          disabled={
                            !live ||
                            !owner ||
                            position.claimable === 0n ||
                            Boolean(pending)
                          }
                          onClick={() => void onClaim(position.id)}
                        >
                          {pending === "claim" ? "Claiming" : "Claim"}
                        </button>
                        <button
                          type="button"
                          className="btn-signal text-sm disabled:opacity-50"
                          disabled={
                            !live ||
                            !owner ||
                            locked ||
                            position.principalReturned ||
                            Boolean(pending)
                          }
                          onClick={() => void onUnstake(position.id)}
                        >
                          {pending === "unstake" ? "Unstaking" : "Unstake"}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-5 rounded-3xl border border-[var(--line)] bg-white/[0.02] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">{TOKEN_TICKER} chart</h2>
              <p className="mt-1 text-sm text-[var(--steel)]">
                PumpSwap BASISSOL/SOL
              </p>
            </div>
            <a
              href={TOKEN_DEXSCREENER_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[var(--steel)] hover:text-white"
            >
              Open DexScreener
              <ExternalLink size={12} />
            </a>
          </div>
          <div
            id="dexscreener-embed"
            className="relative w-full overflow-hidden rounded-2xl pb-[125%] min-[1400px]:pb-[65%]"
          >
            <iframe
              src={DEXSCREENER_EMBED}
              title="BASISSOL DexScreener"
              className="absolute left-0 top-0 h-full w-full border-0"
            />
          </div>
        </section>

        {actionError || error ? (
          <p className="mt-4 text-sm text-[var(--ask)]">{actionError || error}</p>
        ) : null}
        {lastSignature ? (
          <a
            href={explorerTxUrl(lastSignature, "solana")}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-sm text-[var(--base-blue-ui)] hover:text-white"
          >
            View last transaction
            <ExternalLink size={13} />
          </a>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/[0.02] px-4 py-4">
      <div className="text-xs uppercase tracking-[0.14em] text-[var(--gray-40)]">
        {label}
      </div>
      <div className="mt-2 font-mono text-sm sm:text-base">{value}</div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-black/30 px-4 py-3">
      <div className="text-xs uppercase tracking-[0.14em] text-[var(--gray-40)]">
        {label}
      </div>
      <div className="mt-1 font-mono text-sm sm:text-base">{value}</div>
    </div>
  );
}
