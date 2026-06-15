import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "./_components/site-header";
import { Web3Provider } from "./_components/web3-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Baskets | Ostium",
  description: "Build and invest in thematic multi-asset baskets on Ostium.",
  icons: {
    icon: "/logo_small.png",
    shortcut: "/logo_small.png",
    apple: "/logo_small.png",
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
      <body className="min-h-full bg-[#050816] text-white">
        <Web3Provider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
        </Web3Provider>
      </body>
    </html>
  );
}
