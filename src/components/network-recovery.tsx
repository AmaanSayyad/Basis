"use client";

import { useState } from "react";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitNetwork,
  useDisconnect,
} from "@reown/appkit/react";
import { base, solana } from "@reown/appkit/networks";

const BASE_CAIP = "eip155:8453";
const SWITCH_TIMEOUT_MS = 18_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error("Network switch timed out"));
    }, ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function isSupportedNetwork(input: {
  caipNetworkId?: string | null;
  chainId?: string | number | null;
}): boolean {
  const id = String(input.caipNetworkId ?? "").toLowerCase();
  const chainId = String(input.chainId ?? "").toLowerCase();
  if (id === BASE_CAIP || id.startsWith("solana:")) return true;
  return (
    chainId === "8453" ||
    chainId.includes("solana") ||
    chainId === "mainnet-beta"
  );
}

/** Keep the desk usable when the wallet is on a chain Basis does not trade. */
export function NetworkRecovery() {
  const { close } = useAppKit();
  const { disconnect } = useDisconnect();
  const { isConnected } = useAppKitAccount();
  const { caipNetworkId, chainId, switchNetwork } = useAppKitNetwork();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unsupported =
    isConnected &&
    !isSupportedNetwork({
      caipNetworkId: caipNetworkId as string | undefined,
      chainId: chainId as string | number | undefined,
    });

  async function recover(target: "base" | "solana") {
    setBusy(true);
    setError(null);
    close();
    try {
      await withTimeout(
        switchNetwork((target === "solana" ? solana : base) as never),
        SWITCH_TIMEOUT_MS,
      );
    } catch {
      setError(
        target === "solana"
          ? "Solana switch did not finish. Approve the wallet prompt, or disconnect and reconnect."
          : "Base switch did not finish. Approve the wallet prompt, or disconnect and reconnect.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!unsupported) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[80] border-b border-[var(--line)] bg-black/95 px-4 py-3 text-sm text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)]">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] leading-snug text-[var(--fog)]">
          {error ??
            (busy
              ? "Approve the network switch in your wallet."
              : "Wallet is on a network Basis does not trade. Switch to Base or Solana.")}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void recover("base")}
            className="rounded-full bg-[var(--base-blue-ui)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Switching…" : "Switch to Base"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void recover("solana")}
            className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            Switch to Solana
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void disconnect();
              close();
            }}
            className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--fog)] disabled:opacity-60"
          >
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
}
