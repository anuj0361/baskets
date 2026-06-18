"use client";

import { useEffect, useMemo, useState } from "react";
import {
  closeBasketPositions,
  readPortfolioPositions,
  subscribePortfolio,
  type BasketPosition,
} from "@/app/_lib/local-portfolio";

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function getBaseAssetPnlPercent(seed: string) {
  const hash = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  // Deterministic demo range: -6.0% to +10.0%
  return ((hash % 161) - 60) / 10;
}

function getPositionPnl(position: BasketPosition) {
  const baseRows = position.assets.map((asset, index) => {
    const pnlPct = getBaseAssetPnlPercent(`${position.id}-${asset.symbol}-${index}`);
    const pnlUsd = (asset.exposureUsd * pnlPct) / 100;

    return {
      ...asset,
      pnlPct,
      pnlUsd,
    };
  });

  const rawTotalPnlUsd = baseRows.reduce((sum, row) => sum + row.pnlUsd, 0);
  if (rawTotalPnlUsd > 0) {
    return {
      rows: baseRows,
      totalPnlUsd: rawTotalPnlUsd,
      totalPnlPct: position.totalExposureUsd > 0 ? (rawTotalPnlUsd / position.totalExposureUsd) * 100 : 0,
    };
  }

  // Ensure overall position PnL is positive while allowing some assets to stay negative.
  const boostPct = (Math.abs(rawTotalPnlUsd) / Math.max(position.totalExposureUsd, 1)) * 100 + 0.5;
  const adjustedRows = baseRows.map((row) => {
    const pnlPct = row.pnlPct + boostPct;
    const pnlUsd = (row.exposureUsd * pnlPct) / 100;
    return {
      ...row,
      pnlPct,
      pnlUsd,
    };
  });

  const totalPnlUsd = adjustedRows.reduce((sum, row) => sum + row.pnlUsd, 0);
  const totalPnlPct = position.totalExposureUsd > 0 ? (totalPnlUsd / position.totalExposureUsd) * 100 : 0;

  return {
    rows: adjustedRows,
    totalPnlUsd,
    totalPnlPct,
  };
}

export function UserBasketPositions({ basketSlug }: { basketSlug: string }) {
  const [positions, setPositions] = useState<BasketPosition[]>(() =>
    readPortfolioPositions().filter((position) => position.basketSlug === basketSlug),
  );

  useEffect(() => {
    return subscribePortfolio(() => {
      setPositions(readPortfolioPositions().filter((position) => position.basketSlug === basketSlug));
    });
  }, [basketSlug]);

  const positionPnlRows = useMemo(
    () =>
      positions.map((position) => ({
        position,
        pnl: getPositionPnl(position),
      })),
    [positions],
  );

  const summary = useMemo(() => {
    const totalInvested = positions.reduce((sum, position) => sum + position.investedUsd, 0);
    const totalExposure = positions.reduce((sum, position) => sum + position.totalExposureUsd, 0);
    const totalPnlUsd = positionPnlRows.reduce((sum, row) => sum + row.pnl.totalPnlUsd, 0);
    const totalPnlPct = totalExposure > 0 ? (totalPnlUsd / totalExposure) * 100 : 0;

    return { totalInvested, totalExposure, totalPnlUsd, totalPnlPct };
  }, [positions, positionPnlRows]);

  function handleCloseBasket() {
    /*
     * PROD EXECUTION (intentionally disabled for demo)
     * ------------------------------------------------
     * In production, this action should call a secure server endpoint that loops
     * through all open legs and executes Builder SDK `closeTrade` per position.
     *
     * Why commented out:
     * - Delegate+gasless credentials must stay server-side.
     * - Hackathon demo keeps close as local simulated portfolio state.
     *
     * Example server-side flow:
     *
     * for (const position of openPositionsForBasket) {
     *   await tradingClient.closeTrade({
     *     pairId: position.pairId,
     *     idx: position.idx,
     *     closePercent: 100,
     *     price: currentPriceForPair, // from live prices feed
     *   });
     * }
     */

    closeBasketPositions(basketSlug);
  }

  if (positions.length === 0) {
    return (
      <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <h2 className="text-xl font-semibold">Your Basket Position</h2>
        <p className="mt-2 text-sm text-slate-300">
          No open position yet for this basket. Invest to add one to your portfolio.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Your Basket Position</h2>
          <p className="mt-1 text-sm text-slate-300">Dummy portfolio view for hackathon demo.</p>
        </div>
        <button
          type="button"
          onClick={handleCloseBasket}
          className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
        >
          Close Basket
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-slate-800/70 p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Total invested</p>
          <p className="mt-1 text-2xl font-semibold">{formatUsd(summary.totalInvested)}</p>
        </div>
        <div className="rounded-xl border border-cyan-300/25 bg-cyan-400/10 p-4">
          <p className="text-xs uppercase tracking-[0.15em] text-cyan-100/80">Total leveraged exposure</p>
          <p className="mt-1 text-2xl font-semibold text-cyan-100">{formatUsd(summary.totalExposure)}</p>
        </div>
      </div>
      <div className="mt-3 rounded-xl border border-white/10 bg-slate-800/70 p-4">
        <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Total PnL</p>
        <p
          className={`mt-1 text-2xl font-semibold ${summary.totalPnlUsd >= 0 ? "text-emerald-300" : "text-rose-300"
            }`}
        >
          {summary.totalPnlUsd >= 0 ? "+" : ""}
          {formatUsd(summary.totalPnlUsd)} ({summary.totalPnlPct >= 0 ? "+" : ""}
          {summary.totalPnlPct.toFixed(2)}%)
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {positionPnlRows.map(({ position, pnl }) => {
          const pnlPct = pnl.totalPnlPct;
          const pnlUsd = pnl.totalPnlUsd;

          return (
            <div key={position.id} className="rounded-xl border border-white/10 bg-slate-800/60 p-4">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                <span>Entry size: {formatUsd(position.investedUsd)}</span>
                <span>{new Date(position.createdAt).toLocaleString()}</span>
              </div>
              <div className="mb-3 flex items-center justify-between rounded-lg border border-white/10 bg-slate-900/60 p-2 text-xs">
                <span className="text-slate-400">Position PnL</span>
                <span className={`font-semibold ${pnlUsd >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                  {pnlUsd >= 0 ? "+" : ""}
                  {formatUsd(pnlUsd)} ({pnlPct >= 0 ? "+" : ""}
                  {pnlPct.toFixed(2)}%)
                </span>
              </div>
              <div className="space-y-2">
                {pnl.rows.map((asset) => (
                  <div
                    key={`${position.id}-${asset.symbol}`}
                    className="grid grid-cols-[70px_1fr_1fr_1fr] items-center gap-2 rounded-lg border border-white/10 bg-slate-900/60 p-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-100">{asset.symbol}</p>
                      <p className="text-slate-400">{asset.allocation}%</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Capital</p>
                      <p className="font-medium text-slate-200">{formatUsd(asset.collateralUsd)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Exposure</p>
                      <p className="font-medium text-cyan-100">
                        {formatUsd(asset.exposureUsd)} ({asset.leverage}x)
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">PnL</p>
                      <p className={`font-medium ${asset.pnlUsd >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                        {asset.pnlUsd >= 0 ? "+" : ""}
                        {formatUsd(asset.pnlUsd)} ({asset.pnlPct >= 0 ? "+" : ""}
                        {asset.pnlPct.toFixed(2)}%)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
