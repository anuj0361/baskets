import type { BasketAsset } from "./baskets";

export const PORTFOLIO_STORAGE_KEY = "baskets:portfolio:v1";
const PORTFOLIO_UPDATED_EVENT = "portfolio-updated";

export type PositionAsset = {
  symbol: string;
  allocation: number;
  leverage: number;
  collateralUsd: number;
  exposureUsd: number;
};

export type BasketPosition = {
  id: string;
  basketSlug: string;
  basketName: string;
  investedUsd: number;
  totalExposureUsd: number;
  createdAt: number;
  assets: PositionAsset[];
};

type AddPositionInput = {
  basketSlug: string;
  basketName: string;
  assets: BasketAsset[];
  investedUsd: number;
  getLeverage: (symbol: string) => number;
};

function getStorage() {
  if (typeof window === "undefined") return null;
  return window.localStorage;
}

export function readPortfolioPositions(): BasketPosition[] {
  const storage = getStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as BasketPosition[];
  } catch {
    return [];
  }
}

function writePortfolioPositions(positions: BasketPosition[]) {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(positions));
  window.dispatchEvent(new Event(PORTFOLIO_UPDATED_EVENT));
}

export function addPortfolioPosition(input: AddPositionInput) {
  const assets = input.assets.map((asset) => {
    const leverage = input.getLeverage(asset.symbol);
    const collateralUsd = (input.investedUsd * asset.allocation) / 100;
    const exposureUsd = collateralUsd * leverage;

    return {
      symbol: asset.symbol,
      allocation: asset.allocation,
      leverage,
      collateralUsd,
      exposureUsd,
    };
  });

  const totalExposureUsd = assets.reduce((sum, asset) => sum + asset.exposureUsd, 0);
  const now = Date.now();

  const position: BasketPosition = {
    id: `${input.basketSlug}-${now}`,
    basketSlug: input.basketSlug,
    basketName: input.basketName,
    investedUsd: input.investedUsd,
    totalExposureUsd,
    createdAt: now,
    assets,
  };

  const existing = readPortfolioPositions();
  writePortfolioPositions([position, ...existing]);
  return position;
}

export function closeBasketPositions(basketSlug: string) {
  const existing = readPortfolioPositions();
  const filtered = existing.filter((position) => position.basketSlug !== basketSlug);
  writePortfolioPositions(filtered);
}

export function subscribePortfolio(onChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === PORTFOLIO_STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(PORTFOLIO_UPDATED_EVENT, onChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PORTFOLIO_UPDATED_EVENT, onChange);
  };
}
