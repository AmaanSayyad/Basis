import type { NextConfig } from "next";

const nextConfig: import("next").NextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "gmgn.ai" },
      { protocol: "https", hostname: "**.gmgn.ai" },
      { protocol: "https", hostname: "ipfs.filebase.io" },
      { protocol: "https", hostname: "**.filebase.io" },
      { protocol: "https", hostname: "metadata.coinbase.com" },
      { protocol: "https", hostname: "**.o1.exchange" },
      { protocol: "https", hostname: "launch.o1.exchange" },
    ],
  },
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
