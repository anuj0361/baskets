import Link from "next/link";
import Image from "next/image";
import { baskets, formatUsd } from "./_lib/baskets";
import { HomeBasketsList } from "./_components/home-baskets-list";

const totalAum = baskets.reduce((sum, basket) => sum + basket.aumUsd, 0);
const totalInvestors = baskets.reduce((sum, basket) => sum + basket.totalUsers, 0);

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <section className="rounded-3xl border border-white/10 bg-gradient-to-r from-indigo-500/20 via-cyan-500/10 to-transparent p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_280px]">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.15em] text-cyan-200/80">
              Ostium
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">
              Thematic Baskets Marketplace
            </h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Discover trader-built multi-asset baskets, compare projected returns, and invest in
              high-conviction ideas across crypto, macro, and equities.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <Link
                href="/baskets/create"
                className="rounded-full bg-white px-5 py-2 font-medium text-slate-900 transition hover:bg-slate-200"
              >
                Create Basket
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[260px] rounded-2xl border border-white/15 bg-slate-950/50 p-3">
            <Image
              src="/logo_big.png"
              alt="Baskets logo"
              width={260}
              height={260}
              className="h-auto w-full rounded-xl object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <p className="text-sm text-slate-300">Total Baskets</p>
          <p className="mt-2 text-3xl font-semibold">{baskets.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <p className="text-sm text-slate-300">Total AUM</p>
          <p className="mt-2 text-3xl font-semibold">{formatUsd(totalAum)}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <p className="text-sm text-slate-300">Total Users</p>
          <p className="mt-2 text-3xl font-semibold">{totalInvestors.toLocaleString()}</p>
        </div>
      </section>

      <HomeBasketsList predefinedBaskets={baskets} />
    </div>
  );
}
