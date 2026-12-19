import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Inter_Tight, Roboto_Mono, Doto } from "next/font/google";
import { Providers } from "@/components/providers";
import { VercelAnalytics } from "@/components/analytics/vercel-analytics";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#000000",
};

const sans = Inter_Tight({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const mono = Roboto_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const SITE_URL = "https://basisbrown.xyz";
/** Canonical share / link-preview image (Discord, X, Telegram, iMessage, …). */
const SHARE_IMAGE = {
  url: "/logos/basis-icon-512.png",
  width: 512,
  height: 512,
  alt: "Basis",
  type: "image/png",
} as const;

export const metadata: Metadata = {
  title: {
    default: "Basis",
    template: "%s · Basis",
  },
  description:
    "Trade stock-paired launches on Base and Solana mainnet via Jupiter. Basis meter, after-hours risk, and wallet-native swaps. Token $BASISSOL.",
  metadataBase: new URL(SITE_URL),
  applicationName: "Basis",
  authors: [{ name: "Basis", url: SITE_URL }],
  creator: "Basis",
  publisher: "Basis",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/logos/basis.svg", type: "image/svg+xml" },
      { url: "/logos/basis-icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/logos/basis-icon-512.png", sizes: "512x512" }],
  },
  openGraph: {
    title: "Basis",
    description:
      "Where stock pairs get a trading desk. Discover, chart, and trade from your wallet on Base and Solana. Token $BASISSOL.",
    type: "website",
    url: SITE_URL,
    siteName: "Basis",
    locale: "en_US",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary",
    title: "Basis",
    description:
      "Where stock pairs get a trading desk. Discover, chart, and trade from your wallet on Base and Solana. Token $BASISSOL.",
    images: [SHARE_IMAGE.url],
  },
  other: {
    "github:repo": "https://github.com/AmaanSayyad/Basis",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersObj = await headers();
  const cookies = headersObj.get("cookie");

  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${doto.variable} h-full`}
    >
      <body className="min-h-full antialiased">
        <Providers cookies={cookies}>{children}</Providers>
        <VercelAnalytics />
      </body>
    </html>
  );
}
