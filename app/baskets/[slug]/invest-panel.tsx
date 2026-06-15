"use client";

import { useMemo, useState } from "react";
import type { BasketAsset } from "@/app/_lib/baskets";
import { getSuggestedLeverageForSymbol } from "@/app/_lib/leverage";
import { useAccount } from "wagmi";
import { addPortfolioPosition } from "@/app/_lib/local-portfolio";

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

type InvestPanelProps = {
  basketSlug: string;
  basketName: string;
  assets: BasketAsset[];
  walletUsdc?: string;
};

export function InvestPanel({ basketSlug, basketName, assets, walletUsdc }: InvestPanelProps) {
  const { isConnected } = useAccount();
  const [amountInput, setAmountInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const minInvestment = 5 * assets.length;
  const walletBalance = Number(walletUsdc ?? "0");
  const amount = Number(amountInput);
  const hasAmount = Number.isFinite(amount) && amount > 0;
  const isBelowMin = hasAmount && amount < minInvestment;
  const isInsufficientBalance = hasAmount && amount > walletBalance;
  const canInvest = hasAmount && !isBelowMin && !isInsufficientBalance;
  const isCtaDisabled = isConnected ? !canInvest || isSubmitting : true;
  const ctaLabel = isConnected ? "Invest Now" : "Connect Wallet";

  const breakdown = useMemo(() => {
    if (!hasAmount) return [];

    return assets.map((asset) => {
      const leverage = getSuggestedLeverageForSymbol(asset.symbol);
      const collateral = (amount * asset.allocation) / 100;
      const leveragedExposure = collateral * leverage;

      return {
        symbol: asset.symbol,
        allocation: asset.allocation,
        leverage,
        collateral,
        leveragedExposure,
      };
    });
  }, [amount, assets, hasAmount]);

  const totalCollateral = breakdown.reduce((sum, row) => sum + row.collateral, 0);
  const totalExposure = breakdown.reduce((sum, row) => sum + row.leveragedExposure, 0);

  async function handleInvestNow() {
    if (!isConnected || !canInvest || isSubmitting) return;

    setIsSubmitting(true);
    setSuccessMessage(null);

    /*
     * PROD EXECUTION (intentionally disabled for demo)
     * ------------------------------------------------
     * In production, on Invest Now we would send the per-asset plan to a secure
     * server endpoint and call Ostium Builder SDK `openTrade` in a loop.
     *
     * Why this is commented out:
     * - We use delegate+gasless mode with a private key, so execution must happen
     *   server-side (never in this client component).
     * - For hackathon demo reliability, we keep this as a simulated flow.
     *
     * Example server-side flow:
     *
     * const plan = breakdown.map((row) => ({
     *   symbol: row.symbol,
     *   collateralUsd: row.collateral,
     *   leverage: row.leverage,
     *   // pairId resolved from getPairs() mapping
     * }));
     *
     * for (const leg of plan) {
     *   await tradingClient.openTrade({
     *     pairId: leg.pairId,
     *     buy: true,
     *     type: OrderType.Market,
     *     collateral: leg.collateralUsd.toFixed(2),
     *     leverage: String(leg.leverage),
     *     price: currentPriceForPair, // from live prices feed
     *   });
     * }
     */

    await new Promise((resolve) => {
      window.setTimeout(resolve, 2000);
    });

    addPortfolioPosition({
      basketSlug,
      basketName,
      assets,
      investedUsd: amount,
      getLeverage: getSuggestedLeverageForSymbol,
    });

    setIsSubmitting(false);
    setSuccessMessage(`Basket bought successfully: ${formatUsd(amount)} invested.`);
  }

  return (
    <aside className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
      <h2 className="text-lg font-semibold">Invest Now</h2>
      <p className="mt-2 text-sm text-slate-300">
        Enter your amount and preview how capital gets split across basket assets with leverage.
      </p>

      <div className="mt-4 rounded-xl border border-white/10 bg-slate-800/60 p-3">
        <p className="text-xs text-slate-400">Wallet balance</p>
        <p className="mt-1 text-base font-semibold text-slate-100">{formatUsd(walletBalance)} USDC</p>
      </div>

      <label className="mt-4 block">
        <span className="mb-2 block text-sm text-slate-200">Investment amount (USD)</span>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-slate-400">$</span>
          <input
            type="number"
            min={minInvestment}
            step="0.01"
            value={amountInput}
            onChange={(event) => setAmountInput(event.target.value)}
            placeholder="e.g. 500"
            className="w-full rounded-xl border border-white/10 bg-slate-800 py-2.5 pr-3 pl-7 text-sm text-white outline-none ring-cyan-300/60 placeholder:text-slate-400 focus:ring-2"
          />
        </div>
      </label>

      <p className="mt-2 text-xs text-slate-400">
        Minimum investment is {formatUsd(minInvestment)} ({assets.length} assets × $5).
      </p>
      {isBelowMin && (
        <p className="mt-2 text-xs font-medium text-amber-300">
          Amount is below minimum. Enter at least {formatUsd(minInvestment)}.
        </p>
      )}
      {isInsufficientBalance && (
        <p className="mt-2 text-xs font-medium text-rose-300">
          Insufficient wallet balance for this amount.
        </p>
      )}
      {!isConnected && (
        <p className="mt-2 text-xs font-medium text-amber-300">
          Connect your wallet from the top-right button to continue.
        </p>
      )}

      {breakdown.length > 0 && (
        <div className="mt-4 rounded-xl border border-cyan-300/25 bg-cyan-400/10 p-3">
          <p className="text-sm font-semibold text-cyan-100">Investment Breakdown</p>
          <div className="mt-3 space-y-2">
            {breakdown.map((row) => (
              <div
                key={row.symbol}
                className="grid grid-cols-[74px_1fr_1fr] items-center gap-2 rounded-lg border border-white/10 bg-slate-900/60 p-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-100">{row.symbol}</p>
                  <p className="text-slate-400">{row.allocation}%</p>
                </div>
                <div>
                  <p className="text-slate-400">Collateral</p>
                  <p className="font-medium text-slate-200">{formatUsd(row.collateral)}</p>
                </div>
                <div>
                  <p className="text-slate-400">Exposure</p>
                  <p className="font-medium text-cyan-100">
                    {formatUsd(row.leveragedExposure)} ({row.leverage}x)
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 border-t border-white/10 pt-2 text-xs">
            <p className="flex items-center justify-between text-slate-300">
              <span>Total collateral</span>
              <span>{formatUsd(totalCollateral)}</span>
            </p>
            <p className="mt-1 flex items-center justify-between font-semibold text-cyan-100">
              <span>Total leveraged exposure</span>
              <span>{formatUsd(totalExposure)}</span>
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={isCtaDisabled}
        onClick={handleInvestNow}
        className="mt-5 w-full rounded-xl bg-cyan-300 px-4 py-2.5 font-semibold text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Processing..." : ctaLabel}
      </button>
      {successMessage && (
        <p className="mt-3 rounded-lg border border-emerald-300/30 bg-emerald-400/10 px-3 py-2 text-sm font-medium text-emerald-200">
          {successMessage}
        </p>
      )}
      <p className="mt-3 text-xs text-slate-400">
        On click, this amount will be split by allocation and executed per-asset with suggested leverage.
      </p>
    </aside>
  );
}
