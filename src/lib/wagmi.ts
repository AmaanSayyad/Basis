"use client";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { base } from "wagmi/chains";

export const wagmiConfig = getDefaultConfig({
  appName: "Basis",
  projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID || "basis-stock-terminal",
  chains: [base],
  transports: {
    [base.id]: http(),
  },
  ssr: true,
});
