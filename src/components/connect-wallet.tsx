"use client";

import {
  useAppKit,
  useAppKitAccount,
  useAppKitNetwork,
} from "@reown/appkit/react";
import { shortAddr } from "@/lib/utils";

export function ConnectWallet() {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { caipNetwork } = useAppKitNetwork();

  if (isConnected && address) {
    return (
      <button
        type="button"
        data-guide="connect"
        onClick={() => open({ view: "Account" })}
        className="btn-ghost mono text-xs !py-2"
        title={caipNetwork?.name ?? "Base"}
      >
        {shortAddr(address)}
      </button>
    );
  }

  return (
    <button
      type="button"
      data-guide="connect"
      onClick={() => open({ view: "Connect" })}
      className="btn-signal text-xs !py-2"
    >
      Connect
    </button>
  );
}
