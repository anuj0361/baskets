import Link from "next/link";
import Image from "next/image";
import { ConnectWalletButton } from "./connect-wallet-button";

export function SiteHeader() {
  return (
    <header className="border-b border-white/10 bg-[#070b1a]/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo_small.png"
            alt="Baskets logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg object-cover"
            priority
          />
          <span className="text-lg font-semibold tracking-tight text-white">Baskets</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm text-slate-200">
          <Link href="/" className="transition hover:text-white">
            Explore
          </Link>
          <Link href="/baskets/create" className="transition hover:text-white">
            Create Basket
          </Link>
          <ConnectWalletButton />
        </nav>
      </div>
    </header>
  );
}
