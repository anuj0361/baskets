import Link from "next/link";
import { getOstiumReadClient } from "@/app/_lib/ostium";
import { getPairLeverageCap, getRecommendedLeverage, PRODUCT_MAX_LEVERAGE } from "@/app/_lib/leverage";
import { CreateBasketForm } from "./create-basket-form";
import type { PairOption } from "./types";

export const dynamic = "force-dynamic";

async function getPairOptions() {
  try {
    const client = await getOstiumReadClient();
    const { pairs } = await client.getPairs();

    return pairs.map((pair): PairOption => ({
      pairId: pair.pairId,
      pairLabel: `${pair.pairFrom}/${pair.pairTo}`,
      category: pair.category,
      recommendedLeverage: getRecommendedLeverage(pair),
      leverageCap: getPairLeverageCap(pair),
    }));
  } catch (error) {
    console.error("Failed to fetch Ostium pairs for create basket page", error);
    return [];
  }
}

export default async function CreateBasketPage() {
  const pairOptions = await getPairOptions();

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <Link href="/" className="text-sm text-cyan-200 transition hover:text-cyan-100">
        &larr; Back to all baskets
      </Link>

      <section className="mt-4 rounded-3xl border border-white/10 bg-slate-900/70 p-7">
        <h1 className="text-3xl font-semibold tracking-tight">Create Basket</h1>
        <p className="mt-2 text-slate-300">
          Define your thesis, choose assets, and assign capital percentages for each pair.
        </p>
        <div className="mt-5 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 p-4">
          <p className="text-sm font-semibold text-emerald-200">
            Reward: You&apos;ll earn builder fee of each trade.
          </p>
          <p className="mt-1 text-xs text-emerald-100/80">
            Every trade routed through your basket can generate builder fee revenue for you.
          </p>
        </div>
        <div className="mt-3 rounded-2xl border border-cyan-300/30 bg-cyan-400/10 p-4">
          <p className="text-sm font-semibold text-cyan-100">
            Leverage safety mode enabled: never above {PRODUCT_MAX_LEVERAGE}x.
          </p>
          <p className="mt-1 text-xs text-cyan-100/80">
            We auto-suggest leverage by pair category and clamp it to Ostium pair limits.
          </p>
        </div>
        <CreateBasketForm pairOptions={pairOptions} />
      </section>
    </div>
  );
}
