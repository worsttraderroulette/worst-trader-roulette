import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://worsttraderapp.com"
);

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Worst Trader Roulette",
  description:
    "Random leveraged crypto trades. No alpha. No edge. Just vibes.",
  applicationName: "WorstTraderApp",
  authors: [{ name: "WorstTraderApp" }],
  creator: "WorstTraderApp",
  openGraph: {
    title: "Worst Trader Roulette",
    description:
      "Random leveraged crypto trades. No alpha. No edge. Just vibes.",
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
      "Random leveraged crypto trades. No alpha. No edge. Just vibes.",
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
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
