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

export const metadata: Metadata = {
  title: "basis — stock-pair trading terminal on Base · $BasisBrown",
  description:
    "Trade o1 stock-paired launches on Base. $BasisBrown / NVDAc live. Basis meter, after-hours risk, and wallet-native swaps.",
  metadataBase: new URL("https://basis-brown.vercel.app"),
  icons: {
    icon: [{ url: "/logos/basis.svg", type: "image/svg+xml" }],
    apple: [{ url: "/logos/basis-logo.png" }],
  },
  openGraph: {
    title: "basis · $BasisBrown / NVDAc",
    description:
      "Where stock pairs get a trading desk on Base. CA 0xA96D5C8654E87fDed770D472A719312298445801",
    type: "website",
    url: "https://basis-brown.vercel.app",
    images: [{ url: "/logos/basis-logo.png" }],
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
