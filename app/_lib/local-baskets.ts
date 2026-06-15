import type { Basket } from "./baskets";

export const LOCAL_BASKETS_STORAGE_KEY = "baskets:local:v1";
const LOCAL_BASKETS_UPDATED_EVENT = "local-baskets-updated";

export type LocalBasket = Basket & {
  localOnly: true;
  createdAt: number;
};

type CreateLocalBasketInput = {
  name: string;
  tagline: string;
  projectedReturn: number;
  description: string;
  assets: Basket["assets"];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function getStorage() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage;
}

export function readLocalBaskets(): LocalBasket[] {
  const storage = getStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(LOCAL_BASKETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as LocalBasket[];
  } catch {
    return [];
  }
}

export function writeLocalBaskets(localBaskets: LocalBasket[]) {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(LOCAL_BASKETS_STORAGE_KEY, JSON.stringify(localBaskets));
  window.dispatchEvent(new Event(LOCAL_BASKETS_UPDATED_EVENT));
}

export function createLocalBasket(input: CreateLocalBasketInput): LocalBasket {
  const now = Date.now();
  const baseSlug = slugify(input.name) || "my-basket";

  return {
    slug: `${baseSlug}-${now}`,
    name: input.name,
    tagline: input.tagline,
    projectedReturn: input.projectedReturn,
    description: input.description,
    assets: input.assets,
    creator: "You",
    risk: "Medium",
    aumUsd: 0,
    totalUsers: 0,
    localOnly: true,
    createdAt: now,
  };
}

export function subscribeLocalBaskets(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === LOCAL_BASKETS_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCAL_BASKETS_UPDATED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCAL_BASKETS_UPDATED_EVENT, onStoreChange);
  };
}
