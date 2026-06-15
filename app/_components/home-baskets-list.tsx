"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatUsd, type Basket } from "@/app/_lib/baskets";
import { getBasketLeverageProfile, PRODUCT_MAX_LEVERAGE } from "@/app/_lib/leverage";
import {
  readLocalBaskets,
  subscribeLocalBaskets,
  type LocalBasket,
} from "@/app/_lib/local-baskets";

function riskBadgeColor(risk: "Low" | "Medium" | "High") {
  if (risk === "Low") return "bg-emerald-400/20 text-emerald-200";
  if (risk === "Medium") return "bg-amber-400/20 text-amber-200";
  return "bg-rose-400/20 text-rose-200";
}

function BasketCard({ basket, isLocal }: { basket: Basket; isLocal?: boolean }) {
  const leverage = getBasketLeverageProfile(basket.assets);

  const cardContent = (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-slate-300">by {basket.creator}</p>
          <h3 className="mt-1 text-xl font-semibold">{basket.name}</h3>
          <p className="mt-1 text-sm text-slate-300">{basket.tagline}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${riskBadgeColor(basket.risk)}`}>
          {basket.risk} Risk
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-slate-800/70 p-3 text-sm">
        <div>
          <p className="text-slate-300">AUM</p>
          <p className="mt-1 font-semibold">{formatUsd(basket.aumUsd)}</p>
        </div>
        <div>
          <p className="text-slate-300">Users</p>
          <p className="mt-1 font-semibold">{basket.totalUsers.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-slate-300">Projected</p>
          <p className="mt-1 font-semibold text-emerald-300">+{basket.projectedReturn}%</p>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-cyan-300/25 bg-cyan-400/10 p-3 text-xs">
        <p className="font-semibold text-cyan-100">Leverage profile</p>
        <p className="mt-1 text-cyan-100/85">
          Avg {leverage.avg}x • Range {leverage.min}x-{leverage.max}x • Hard cap {PRODUCT_MAX_LEVERAGE}x
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {basket.assets.slice(0, 5).map((asset) => (
          <span
            key={asset.symbol}
            className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-slate-200"
          >
            {asset.symbol} {asset.allocation}%
          </span>
        ))}
      </div>

      <p className="mt-4 text-sm font-medium text-cyan-200 transition group-hover:text-cyan-100">
        {isLocal ? "Stored locally on this browser" : "View basket details ->"}
      </p>
    </>
  );

  if (isLocal) {
    return (
      <div className="group rounded-2xl border border-white/10 bg-slate-900/70 p-5 transition hover:border-cyan-300/50 hover:bg-slate-900">
        {cardContent}
      </div>
    );
  }

  return (
    <Link
      href={`/baskets/${basket.slug}`}
      className="group rounded-2xl border border-white/10 bg-slate-900/70 p-5 transition hover:border-cyan-300/50 hover:bg-slate-900"
    >
      {cardContent}
    </Link>
  );
}

export function HomeBasketsList({ predefinedBaskets }: { predefinedBaskets: Basket[] }) {
  const [localBaskets, setLocalBaskets] = useState<LocalBasket[]>(() => readLocalBaskets());

  useEffect(() => {
    return subscribeLocalBaskets(() => {
      setLocalBaskets(readLocalBaskets());
    });
  }, []);

  const totalCount = useMemo(
    () => predefinedBaskets.length + localBaskets.length,
    [predefinedBaskets.length, localBaskets.length],
  );

  return (
    <section className="mt-10">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight">Explore Baskets</h2>
        <p className="text-sm text-slate-300">{totalCount} total baskets</p>
      </div>

      {localBaskets.length > 0 && (
        <>
          <div className="mb-3 mt-1 flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-cyan-200/90">
              Your Local Baskets
            </h3>
            <p className="text-xs text-slate-400">Saved in this browser</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {localBaskets.map((basket) => (
              <BasketCard key={basket.slug} basket={basket} isLocal />
            ))}
          </div>
        </>
      )}

      <div className="mb-3 mt-8 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-200/90">
          Predefined Baskets
        </h3>
        <p className="text-xs text-slate-400">{predefinedBaskets.length} seeded baskets</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {predefinedBaskets.map((basket) => (
          <BasketCard key={basket.slug} basket={basket} />
        ))}
      </div>
    </section>
  );
}
