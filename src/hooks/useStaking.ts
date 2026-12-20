"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Connection, PublicKey, type Transaction } from "@solana/web3.js";
import {
  useAppKitAccount,
  useAppKitNetwork,
  useAppKitProvider,
} from "@reown/appkit/react";
import type { Provider as SolanaProvider } from "@reown/appkit-adapter-solana/react";
import { solana } from "@reown/appkit/networks";
import { useChainMode } from "@/hooks/useChainMode";
import { isSolanaAddress } from "@/lib/chain-mode";
import {
  buildClaimTransaction,
  buildStakeTransaction,
  buildUnstakeTransaction,
  loadStakeSnapshot,
  simulateAndSend,
  stakeRpcUrl,
  type StakeSnapshot,
} from "@/lib/staking/client";

const EMPTY: StakeSnapshot = {
  programLive: false,
  configLive: false,
  mintLive: false,
  tokenProgram: PublicKey.default,
  decimals: 6,
  config: null,
  rewardVaultBalance: 0n,
  stakeVaultBalance: 0n,
  walletBalance: 0n,
  positions: [],
  totalStakedByUser: 0n,
  totalClaimable: 0n,
};

export function useStaking() {
  const { isSolana } = useChainMode();
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider<SolanaProvider>("solana");
  const { switchNetwork } = useAppKitNetwork();

  const owner = useMemo(() => {
    if (!address || !isSolanaAddress(address)) return null;
    try {
      return new PublicKey(address);
    } catch {
      return null;
    }
  }, [address]);

  const connection = useMemo(
    () => new Connection(stakeRpcUrl(), "confirmed"),
    [],
  );

  const [snapshot, setSnapshot] = useState<StakeSnapshot>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [lastSignature, setLastSignature] = useState<string | null>(null);

  const refresh = useCallback(async (opts?: { quiet?: boolean }) => {
    if (!opts?.quiet) setLoading(true);
    try {
      const next = await Promise.race([
        loadStakeSnapshot(connection, owner),
        new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error("Staking state timed out")), 12_000);
        }),
      ]);
      setSnapshot(next);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load staking state");
    } finally {
      setLoading(false);
    }
  }, [connection, owner]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => {
      void refresh({ quiet: true });
    }, 20_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const live = snapshot.programLive && snapshot.configLive;

  const send = useCallback(
    async (label: string, build: () => Promise<Transaction>) => {
      if (!owner || !walletProvider) {
        throw new Error("Connect a Solana wallet to stake");
      }
      setPending(label);
      setError(null);
      try {
        const transaction = await build();
        const signature = await simulateAndSend({
          connection,
          owner,
          transaction,
          send: (tx, conn) => walletProvider.sendTransaction(tx, conn),
        });
        setLastSignature(signature);
        await refresh();
        return signature;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Transaction was not sent";
        setError(message);
        throw err;
      } finally {
        setPending(null);
      }
    },
    [connection, owner, refresh, walletProvider],
  );

  const stake = useCallback(
    (amount: bigint, term: number) =>
      send("stake", () => {
        if (!owner) throw new Error("Connect a Solana wallet to stake");
        return buildStakeTransaction({ connection, owner, amount, term });
      }),
    [connection, owner, send],
  );

  const claim = useCallback(
    (positionId: bigint) =>
      send("claim", () => {
        if (!owner) throw new Error("Connect a Solana wallet to claim");
        return buildClaimTransaction({ connection, owner, positionId });
      }),
    [connection, owner, send],
  );

  const unstake = useCallback(
    (positionId: bigint) =>
      send("unstake", () => {
        if (!owner) throw new Error("Connect a Solana wallet to unstake");
        if (!snapshot.config) throw new Error("Staking config is not live");
        return buildUnstakeTransaction({
          connection,
          owner,
          positionId,
          stakeVault: snapshot.config.stakeVault,
        });
      }),
    [connection, owner, send, snapshot.config],
  );

  const switchToSolana = useCallback(async () => {
    await switchNetwork(solana as never);
  }, [switchNetwork]);

  return {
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
  };
}
