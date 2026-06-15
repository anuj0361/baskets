export type BasketAsset = {
  symbol: string;
  allocation: number;
};

export type Basket = {
  slug: string;
  name: string;
  tagline: string;
  risk: "Low" | "Medium" | "High";
  creator: string;
  projectedReturn: number;
  aumUsd: number;
  totalUsers: number;
  description: string;
  assets: BasketAsset[];
};

export const baskets: Basket[] = [
  {
    slug: "ai-supercycle",
    name: "AI Supercycle",
    tagline: "Bullish AI infrastructure.",
    risk: "High",
    creator: "MacroQuant",
    projectedReturn: 34.8,
    aumUsd: 1240000,
    totalUsers: 219,
    description:
      "Concentrated exposure to AI compute and semiconductor leaders with a BTC kicker.",
    assets: [
      { symbol: "NVDA", allocation: 30 },
      { symbol: "MSFT", allocation: 20 },
      { symbol: "AVGO", allocation: 15 },
      { symbol: "TSM", allocation: 15 },
      { symbol: "ARM", allocation: 10 },
      { symbol: "BTC", allocation: 10 },
    ],
  },
  {
    slug: "crypto-beta",
    name: "Crypto Beta",
    tagline: "High-conviction crypto exposure.",
    risk: "High",
    creator: "ChainSeeker",
    projectedReturn: 41.2,
    aumUsd: 930000,
    totalUsers: 186,
    description:
      "Momentum-driven crypto allocation for traders seeking upside in liquid majors and high-beta tokens.",
    assets: [
      { symbol: "BTC", allocation: 35 },
      { symbol: "ETH", allocation: 25 },
      { symbol: "SOL", allocation: 20 },
      { symbol: "HYPE", allocation: 10 },
      { symbol: "LINK", allocation: 10 },
    ],
  },
  {
    slug: "digital-asset-infrastructure",
    name: "Digital Asset Infrastructure",
    tagline: "Bet on companies making money from crypto.",
    risk: "Medium",
    creator: "TradFiOnchain",
    projectedReturn: 26.4,
    aumUsd: 710000,
    totalUsers: 138,
    description:
      "Equity-heavy basket focused on exchanges, treasury plays, and brokerage rails tied to digital asset adoption.",
    assets: [
      { symbol: "COIN", allocation: 30 },
      { symbol: "MSTR", allocation: 25 },
      { symbol: "HOOD", allocation: 20 },
      { symbol: "BTC", allocation: 15 },
      { symbol: "CRCL", allocation: 10 },
    ],
  },
  {
    slug: "inflation-hedge",
    name: "Inflation Hedge",
    tagline: "For macro users.",
    risk: "Low",
    creator: "MacroDesk",
    projectedReturn: 15.7,
    aumUsd: 560000,
    totalUsers: 102,
    description:
      "Commodity allocation designed for inflationary cycles and supply-side shocks.",
    assets: [
      { symbol: "Gold", allocation: 40 },
      { symbol: "Silver", allocation: 20 },
      { symbol: "WTI", allocation: 20 },
      { symbol: "Brent", allocation: 20 },
    ],
  },
  {
    slug: "energy-crisis",
    name: "Energy Crisis",
    tagline: "Energy-led breakout thesis.",
    risk: "Medium",
    creator: "OilTape",
    projectedReturn: 23.9,
    aumUsd: 490000,
    totalUsers: 84,
    description:
      "Built around crude benchmarks and energy equities for geopolitics-driven volatility.",
    assets: [
      { symbol: "WTI", allocation: 35 },
      { symbol: "Brent", allocation: 35 },
      { symbol: "XLE", allocation: 20 },
      { symbol: "CVX", allocation: 10 },
    ],
  },
  {
    slug: "magnificent-seven",
    name: "Magnificent Seven",
    tagline: "US mega-cap momentum basket.",
    risk: "Medium",
    creator: "EquityFlow",
    projectedReturn: 22.1,
    aumUsd: 1390000,
    totalUsers: 304,
    description:
      "Core US growth basket with broad exposure to the most dominant tech leaders.",
    assets: [
      { symbol: "AAPL", allocation: 15 },
      { symbol: "MSFT", allocation: 15 },
      { symbol: "NVDA", allocation: 20 },
      { symbol: "META", allocation: 15 },
      { symbol: "AMZN", allocation: 15 },
      { symbol: "GOOG", allocation: 10 },
      { symbol: "TSLA", allocation: 10 },
    ],
  },
  {
    slug: "risk-on",
    name: "Risk-On",
    tagline: "When liquidity is flowing.",
    risk: "High",
    creator: "MomentumRoom",
    projectedReturn: 32.3,
    aumUsd: 880000,
    totalUsers: 157,
    description:
      "Cross-asset growth expression combining crypto beta with US tech index strength.",
    assets: [
      { symbol: "BTC", allocation: 25 },
      { symbol: "SOL", allocation: 20 },
      { symbol: "NVDA", allocation: 20 },
      { symbol: "US100", allocation: 20 },
      { symbol: "ETH", allocation: 15 },
    ],
  },
  {
    slug: "safe-haven",
    name: "Safe Haven",
    tagline: "Defensive macro basket.",
    risk: "Low",
    creator: "DefensiveAlpha",
    projectedReturn: 12.8,
    aumUsd: 640000,
    totalUsers: 121,
    description:
      "Lower-volatility blend of metals, duration, and FX stability positioning.",
    assets: [
      { symbol: "Gold", allocation: 40 },
      { symbol: "Silver", allocation: 20 },
      { symbol: "TLT", allocation: 20 },
      { symbol: "USD/CHF", allocation: 20 },
    ],
  },
  {
    slug: "degenerate-ai",
    name: "Degenerate AI",
    tagline: "For crypto Twitter.",
    risk: "High",
    creator: "DeFiDegen",
    projectedReturn: 39.6,
    aumUsd: 420000,
    totalUsers: 96,
    description:
      "Fast-beta mix of AI-linked equities and crypto names tuned for aggressive traders.",
    assets: [
      { symbol: "NVDA", allocation: 25 },
      { symbol: "HYPE", allocation: 25 },
      { symbol: "SOL", allocation: 20 },
      { symbol: "BTC", allocation: 15 },
      { symbol: "ARM", allocation: 15 },
    ],
  },
  {
    slug: "world-economy",
    name: "World Economy",
    tagline: "Most unique basket.",
    risk: "Medium",
    creator: "GlobalMacroLab",
    projectedReturn: 19.4,
    aumUsd: 770000,
    totalUsers: 133,
    description:
      "Balanced macro basket across US, Europe, Japan, FX, commodities, and crypto.",
    assets: [
      { symbol: "US500", allocation: 25 },
      { symbol: "GER40", allocation: 15 },
      { symbol: "JP225", allocation: 15 },
      { symbol: "Gold", allocation: 15 },
      { symbol: "EUR/USD", allocation: 15 },
      { symbol: "BTC", allocation: 15 },
    ],
  },
];

export const basketBySlug = new Map(baskets.map((basket) => [basket.slug, basket]));

export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
