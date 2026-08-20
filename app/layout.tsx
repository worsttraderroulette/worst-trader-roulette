import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://worsttraderapp.com"
);

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Worst Trader Roulette",
  description:
    "A parody crypto trade generator with asset-aware leverage and a Hyperliquid-only market filter.",
  applicationName: "WorstTraderApp",
  authors: [{ name: "WorstTraderApp" }],
  creator: "WorstTraderApp",
  openGraph: {
    title: "Worst Trader Roulette",
    description:
      "Asset-aware parody crypto trades with a Hyperliquid-only market filter.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Worst Trader Roulette by WorstTraderApp",
      },
    ],
    siteName: "WorstTraderApp",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Worst Trader Roulette",
    description:
      "Asset-aware parody crypto trades with a Hyperliquid-only market filter.",
    creator: "@WorstTraderApp",
    images: ["/twitter-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
