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
        className="btn-ghost mono shrink-0 text-xs !h-9 !min-h-0 !px-2.5 !py-0 sm:!px-3"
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
      className="btn-signal shrink-0 text-xs !h-9 !min-h-0 !px-3 !py-0 sm:!px-4"
    >
      Connect
    </button>
  );
}
