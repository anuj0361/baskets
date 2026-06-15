"use client";

import { useMemo, useState } from "react";
import { PRODUCT_MAX_LEVERAGE } from "@/app/_lib/leverage";
import type { PairOption } from "./types";
import { createLocalBasket, readLocalBaskets, writeLocalBaskets } from "@/app/_lib/local-baskets";

type BasketRow = {
  id: string;
  pairLabel: string;
  allocation: string;
};

const allocationPresets = ["30", "30", "20", "20"];

function createRow(index: number, pairLabel = "", allocation = ""): BasketRow {
  return {
    id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`,
    pairLabel,
    allocation,
  };
}

export function CreateBasketForm({ pairOptions }: { pairOptions: PairOption[] }) {
  const initialRows = allocationPresets.map((allocation, index) =>
    createRow(index, pairOptions[index]?.pairLabel ?? "", allocation),
  );

  const [rows, setRows] = useState<BasketRow[]>(initialRows);
  const [basketName, setBasketName] = useState("");
  const [projectedReturns, setProjectedReturns] = useState("");
  const [thesis, setThesis] = useState("");
  const [publishMessage, setPublishMessage] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const totalAllocation = rows.reduce((sum, row) => sum + (Number(row.allocation) || 0), 0);
  const pairByLabel = useMemo(
    () => new Map(pairOptions.map((pair) => [pair.pairLabel, pair])),
    [pairOptions],
  );

  function addRow() {
    setRows((prev) => [...prev, createRow(prev.length)]);
  }

  function removeRow(id: string) {
    setRows((prev) => (prev.length === 1 ? prev : prev.filter((row) => row.id !== id)));
  }

  function updateRow(id: string, patch: Partial<BasketRow>) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function handlePublish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPublishMessage(null);
    setPublishError(null);

    const trimmedName = basketName.trim();
    if (!trimmedName) {
      setPublishError("Basket name is required.");
      return;
    }

    const filteredRows = rows.filter((row) => row.pairLabel && Number(row.allocation) > 0);
    if (filteredRows.length === 0) {
      setPublishError("Add at least one valid asset with allocation.");
      return;
    }

    if (Math.abs(totalAllocation - 100) > 0.001) {
      setPublishError("Allocation must total exactly 100%.");
      return;
    }

    const projectedReturnValue = Number(projectedReturns || "0");
    const assets = filteredRows.map((row) => {
      const [symbol] = row.pairLabel.split("/");
      return {
        symbol,
        allocation: Number(row.allocation),
      };
    });

    const localBasket = createLocalBasket({
      name: trimmedName,
      tagline: thesis.trim() ? thesis.trim().slice(0, 80) : "Custom user-created basket.",
      projectedReturn: Number.isFinite(projectedReturnValue) ? projectedReturnValue : 0,
      description: thesis.trim() || "Custom basket published locally.",
      assets,
    });

    const existing = readLocalBaskets();
    writeLocalBaskets([localBasket, ...existing]);

    setPublishMessage("Basket published locally. It now appears on the list page.");
  }

  return (
    <form className="mt-7 space-y-6" onSubmit={handlePublish}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-slate-200">Basket Name</span>
          <input
            type="text"
            value={basketName}
            onChange={(event) => setBasketName(event.target.value)}
            placeholder="e.g. Next Macro Rotation"
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none ring-cyan-300/60 placeholder:text-slate-400 focus:ring-2"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-200">Projected Returns (%)</span>
          <input
            type="number"
            value={projectedReturns}
            onChange={(event) => setProjectedReturns(event.target.value)}
            placeholder="e.g. 24"
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none ring-cyan-300/60 placeholder:text-slate-400 focus:ring-2"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm text-slate-200">Investment Thesis</span>
        <textarea
          value={thesis}
          onChange={(event) => setThesis(event.target.value)}
          placeholder="Explain why this basket should outperform..."
          rows={4}
          className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none ring-cyan-300/60 placeholder:text-slate-400 focus:ring-2"
        />
      </label>

      <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Asset Allocation</h2>
          <button
            type="button"
            onClick={addRow}
            className="rounded-lg border border-white/20 px-3 py-1.5 text-xs text-slate-100 transition hover:bg-slate-700"
          >
            + Add Asset
          </button>
        </div>
        <div className="space-y-3">
          {rows.map((row) => {
            const selectedPair = pairByLabel.get(row.pairLabel);

            return (
              <div key={row.id} className="grid gap-3 sm:grid-cols-[1fr_120px_130px_95px]">
                <select
                  value={row.pairLabel}
                  onChange={(event) => updateRow(row.id, { pairLabel: event.target.value })}
                  className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm outline-none ring-cyan-300/60 focus:ring-2"
                >
                  <option value="" disabled>
                    Select pair
                  </option>
                  {pairOptions.map((pair) => (
                    <option key={pair.pairId} value={pair.pairLabel}>
                      {pair.pairLabel}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <input
                    type="number"
                    value={row.allocation}
                    onChange={(event) => updateRow(row.id, { allocation: event.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 pr-7 text-sm outline-none ring-cyan-300/60 focus:ring-2"
                  />
                  <span className="pointer-events-none absolute right-3 top-2 text-sm text-slate-400">
                    %
                  </span>
                </div>
                <div className="rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-3 py-2 text-xs">
                  <p className="font-semibold text-cyan-100">
                    {selectedPair?.recommendedLeverage ?? 1}x suggested
                  </p>
                  <p className="text-cyan-100/80">
                    max {selectedPair?.leverageCap ?? PRODUCT_MAX_LEVERAGE}x
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
                  disabled={rows.length === 1}
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Allocation must sum to 100%. Current total: {totalAllocation}%.
        </p>
        <p className="mt-1 text-xs text-slate-400">Loaded {pairOptions.length} live pairs from Ostium SDK.</p>
        <p className="mt-1 text-xs text-slate-400">
          Suggested leverage guide: Crypto 2x, Commodities 2x, Stocks 2x, Forex/Indices 3x.
          Everything is capped by pair limits and {PRODUCT_MAX_LEVERAGE}x product max.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="rounded-xl bg-cyan-300 px-5 py-2.5 font-semibold text-slate-900">
          Publish Basket
        </button>
        <button
          type="button"
          className="rounded-xl border border-white/20 px-5 py-2.5 font-semibold text-slate-100"
        >
          Save Draft
        </button>
      </div>
      {publishError && <p className="text-sm font-medium text-rose-300">{publishError}</p>}
      {publishMessage && <p className="text-sm font-medium text-emerald-300">{publishMessage}</p>}
    </form>
  );
}
