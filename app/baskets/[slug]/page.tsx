import Link from "next/link";
import { notFound } from "next/navigation";
import { basketBySlug, baskets, formatUsd } from "@/app/_lib/baskets";
import { getOstiumReadClient } from "@/app/_lib/ostium";
import {
  getBasketLeverageProfile,
  getSuggestedLeverageForSymbol,
  PRODUCT_MAX_LEVERAGE,
} from "@/app/_lib/leverage";
import { InvestPanel } from "./invest-panel";
import { UserBasketPositions } from "./user-basket-positions";

export const dynamic = "force-dynamic";

function riskBadgeColor(risk: "Low" | "Medium" | "High") {
  if (risk === "Low") return "bg-emerald-400/20 text-emerald-200";
  if (risk === "Medium") return "bg-amber-400/20 text-amber-200";
  return "bg-rose-400/20 text-rose-200";
}

export function generateStaticParams() {
  return baskets.map((basket) => ({ slug: basket.slug }));
}

export default async function BasketDetailsPage(props: PageProps<"/baskets/[slug]">) {
  const { slug } = await props.params;
  const basket = basketBySlug.get(slug);

  if (!basket) {
    notFound();
  }
  const leverage = getBasketLeverageProfile(basket.assets);
  let walletUsdcBalance = "0";
  const traderAddress = process.env.TRADER_ADDRESS as `0x${string}` | undefined;

  if (traderAddress) {
    try {
      const readClient = await getOstiumReadClient();
      const balances = await readClient.getBalances(traderAddress);
      walletUsdcBalance = balances.usdc;
    } catch (error) {
      console.error("Failed to load trader wallet balance", error);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10">
      <Link href="/" className="text-sm text-cyan-200 transition hover:text-cyan-100">
        &larr; Back to all baskets
      </Link>

      <section className="mt-4 rounded-3xl border border-white/10 bg-slate-900/70 p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-300">by {basket.creator}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{basket.name}</h1>
            <p className="mt-2 max-w-2xl text-slate-300">{basket.description}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${riskBadgeColor(basket.risk)}`}>
            {basket.risk} Risk
          </span>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-slate-800/70 p-4">
            <p className="text-sm text-slate-300">Total AUM</p>
            <p className="mt-1 text-2xl font-semibold">{formatUsd(basket.aumUsd)}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-800/70 p-4">
            <p className="text-sm text-slate-300">Total Users</p>
            <p className="mt-1 text-2xl font-semibold">{basket.totalUsers.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-800/70 p-4">
            <p className="text-sm text-slate-300">Projected Returns</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-300">+{basket.projectedReturn}%</p>
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-cyan-300/25 bg-cyan-400/10 p-4">
          <p className="text-sm font-semibold text-cyan-100">Leverage profile</p>
          <p className="mt-1 text-sm text-cyan-100/85">
            Suggested average {leverage.avg}x with per-asset range {leverage.min}x-{leverage.max}x.
            Product hard cap is {PRODUCT_MAX_LEVERAGE}x.
          </p>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <h2 className="text-xl font-semibold">Basket Allocation</h2>
          <p className="mt-1 text-sm text-slate-300">
            Current composition and target capital allocation for each pair.
          </p>
          <div className="mt-5 space-y-3">
            {basket.assets.map((asset) => (
              <div key={asset.symbol} className="rounded-xl border border-white/10 bg-slate-800/70 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-100">{asset.symbol}</span>
                  <span className="text-slate-300">{asset.allocation}%</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Suggested leverage</span>
                  <span className="rounded-full border border-cyan-300/30 bg-cyan-400/10 px-2 py-0.5 font-semibold text-cyan-100">
                    {getSuggestedLeverageForSymbol(asset.symbol)}x
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700">
                  <div className="h-full rounded-full bg-cyan-300" style={{ width: `${asset.allocation}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <InvestPanel
          basketSlug={basket.slug}
          basketName={basket.name}
          assets={basket.assets}
          walletUsdc={walletUsdcBalance}
        />
      </section>
      <UserBasketPositions basketSlug={basket.slug} />
    </div>
  );
}
