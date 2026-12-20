"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { cookieToInitialState, WagmiProvider, type Config } from "wagmi";
import { createAppKit } from "@reown/appkit/react";
import { base, solana } from "@reown/appkit/networks";
import { projectId, solanaAdapter, wagmiAdapter } from "@/config";
import { PostHogProvider } from "@/components/analytics/posthog-provider";
import { GuideProvider } from "@/components/guide-tour";
import { NetworkRecovery } from "@/components/network-recovery";
import { APP_URL } from "@/lib/links";

const appOrigin =
  typeof window !== "undefined" ? window.location.origin : APP_URL;

const metadata = {
  name: "basis",
  description: "Stock-pair terminal on Base · Solana Jupiter desk",
  url: appOrigin,
  icons: [`${appOrigin}/logos/basis-icon-512.png`],
};

createAppKit({
  adapters: [wagmiAdapter, solanaAdapter],
  projectId,
  // Dual EVM + Solana - AppKitNetwork union is looser than viem Chain types
  networks: [base, solana] as never,
  defaultNetwork: base as never,
  metadata,
  // Unsupported-chain modal cannot be dismissed and can wait forever on the wallet.
  allowUnsupportedChain: true,
  themeMode: "dark",
  themeVariables: {
    "--w3m-accent": "#0052FF",
    "--w3m-border-radius-master": "2px",
  },
  features: {
    analytics: true,
  },
});

export function Providers({
  children,
  cookies,
}: {
  children: ReactNode;
  cookies?: string | null;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 10_000, retry: 1 },
        },
      }),
  );

  const initialState = cookieToInitialState(
    wagmiAdapter.wagmiConfig as Config,
    cookies,
  );

  return (
    <WagmiProvider
      config={wagmiAdapter.wagmiConfig as Config}
      initialState={initialState}
    >
      <QueryClientProvider client={queryClient}>
        <PostHogProvider>
          <GuideProvider>
            <NetworkRecovery />
            {children}
          </GuideProvider>
        </PostHogProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
