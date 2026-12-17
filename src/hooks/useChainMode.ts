"use client";

import { useMemo } from "react";
import { useAppKitNetwork } from "@reown/appkit/react";
import {
  chainModeFromNetwork,
  type ChainMode,
} from "@/lib/chain-mode";

export function useChainMode(): {
  chainMode: ChainMode;
  isSolana: boolean;
  isBase: boolean;
} {
  const { caipNetwork, caipNetworkId, chainId } = useAppKitNetwork();

  const chainMode = useMemo(
    () =>
      chainModeFromNetwork({
        caipNetworkId: caipNetworkId as string | undefined,
        name: caipNetwork?.name,
        chainId: chainId as string | number | undefined,
      }),
    [caipNetwork?.name, caipNetworkId, chainId],
  );

  return {
    chainMode,
    isSolana: chainMode === "solana",
    isBase: chainMode === "base",
  };
}
