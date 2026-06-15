import type { Pair } from "@ostium/builder-sdk";

export const PRODUCT_MAX_LEVERAGE = 5;

const CATEGORY_BASE_LEVERAGE: Record<string, number> = {
  crypto: 2,
  stocks: 2,
  commodities: 2,
  forex: 3,
  indices: 3,
  etf: 2,
};

const HIGH_VOL_SYMBOLS = new Set(["BTC", "ETH", "SOL", "HYPE"]);
const FOREX_SYMBOLS = new Set(["EUR/USD", "USD/CHF"]);
const COMMODITY_SYMBOLS = new Set(["Gold", "Silver", "WTI", "Brent"]);
const INDEX_SYMBOLS = new Set(["US100", "US500", "GER40", "JP225", "UK100"]);
const CRYPTO_SYMBOLS = new Set(["BTC", "ETH", "SOL", "HYPE", "LINK"]);

export function getPairLeverageCap(pair: Pair) {
  const pairCap = Number(pair.maxLeverage) || PRODUCT_MAX_LEVERAGE;
  const overnightCap =
    pair.overnightMaxLeverage > 0 ? pair.overnightMaxLeverage : PRODUCT_MAX_LEVERAGE;

  return Math.max(1, Math.min(PRODUCT_MAX_LEVERAGE, pairCap, overnightCap));
}

export function getRecommendedLeverage(pair: Pair) {
  const baseFromCategory = CATEGORY_BASE_LEVERAGE[pair.category?.toLowerCase()] ?? 2;
  const base = HIGH_VOL_SYMBOLS.has(pair.pairFrom) ? Math.min(baseFromCategory, 2) : baseFromCategory;
  const cap = getPairLeverageCap(pair);

  return Math.max(1, Math.min(base, cap));
}

function inferCategoryFromSymbol(symbol: string) {
  if (CRYPTO_SYMBOLS.has(symbol)) return "crypto";
  if (COMMODITY_SYMBOLS.has(symbol)) return "commodities";
  if (FOREX_SYMBOLS.has(symbol)) return "forex";
  if (INDEX_SYMBOLS.has(symbol)) return "indices";
  return "stocks";
}

export function getSuggestedLeverageForSymbol(symbol: string) {
  const category = inferCategoryFromSymbol(symbol);
  const baseFromCategory = CATEGORY_BASE_LEVERAGE[category] ?? 2;
  const base = HIGH_VOL_SYMBOLS.has(symbol) ? Math.min(baseFromCategory, 2) : baseFromCategory;
  return Math.max(1, Math.min(base, PRODUCT_MAX_LEVERAGE));
}

export function getBasketLeverageProfile(assets: Array<{ symbol: string }>) {
  const suggestions = assets.map((asset) => getSuggestedLeverageForSymbol(asset.symbol));
  const min = Math.min(...suggestions);
  const max = Math.max(...suggestions);
  const avg = suggestions.reduce((sum, value) => sum + value, 0) / suggestions.length;

  return {
    min,
    max,
    avg: Number(avg.toFixed(1)),
  };
}
