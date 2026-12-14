import { RentalProduct, TenureMonths, getRentByTenure } from '../data/initialData';

export const WISHLIST_STORAGE_KEY = 'rentmojo_wishlist_v1';

export interface WishlistItemEntry {
  productId: string;
  tenure: TenureMonths;
  addedAtIso: string;
}

export interface WishlistCartItemLike {
  product: RentalProduct;
  tenure: TenureMonths;
  quantity: number;
}

export interface ResolvedWishlistItem {
  entry: WishlistItemEntry;
  product: RentalProduct;
  monthlyRent: number;
  threeMonthRent: number;
  monthlySavingsVs3M: number;
  securityDeposit: number;
  outOfStock: boolean;
}

const VALID_TENURES = new Set<number>([3, 6, 12, 24]);

export function sanitizeTenure(value: unknown, fallback: TenureMonths = 12): TenureMonths {
  const num = Number(value);
  return VALID_TENURES.has(num) ? (num as TenureMonths) : fallback;
}

export function sanitizeStoredWishlist(raw: unknown): WishlistItemEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cleaned: WishlistItemEntry[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Record<string, unknown>;
    const productId = typeof candidate.productId === 'string' ? candidate.productId.trim() : '';
    if (!productId || seen.has(productId)) continue;
    seen.add(productId);
    cleaned.push({
      productId,
      tenure: sanitizeTenure(candidate.tenure, 12),
      addedAtIso:
        typeof candidate.addedAtIso === 'string' && candidate.addedAtIso.trim()
          ? candidate.addedAtIso
          : new Date().toISOString(),
    });
  }

  return cleaned;
}

export function isProductWishlisted(list: WishlistItemEntry[], productId: string): boolean {
  return list.some((entry) => entry.productId === productId);
}

export function toggleWishlistEntry(
  list: WishlistItemEntry[],
  productId: string,
  tenure: TenureMonths,
  nowIso: string = new Date().toISOString()
): { nextList: WishlistItemEntry[]; action: 'added' | 'removed' } {
  const exists = list.some((entry) => entry.productId === productId);
  if (exists) {
    return {
      nextList: list.filter((entry) => entry.productId !== productId),
      action: 'removed',
    };
  }
  return {
    nextList: [{ productId, tenure: sanitizeTenure(tenure, 12), addedAtIso: nowIso }, ...list],
    action: 'added',
  };
}

export function upsertWishlistEntry(
  list: WishlistItemEntry[],
  productId: string,
  tenure: TenureMonths,
  nowIso: string = new Date().toISOString()
): { nextList: WishlistItemEntry[]; wasAlreadyPresent: boolean } {
  const cleanTenure = sanitizeTenure(tenure, 12);
  const existingIdx = list.findIndex((entry) => entry.productId === productId);
  if (existingIdx > -1) {
    const updated: WishlistItemEntry = {
      ...list[existingIdx],
      tenure: cleanTenure,
      addedAtIso: nowIso,
    };
    const rest = list.filter((_, i) => i !== existingIdx);
    return { nextList: [updated, ...rest], wasAlreadyPresent: true };
  }
  return {
    nextList: [{ productId, tenure: cleanTenure, addedAtIso: nowIso }, ...list],
    wasAlreadyPresent: false,
  };
}

export function removeWishlistEntry(
  list: WishlistItemEntry[],
  productId: string
): WishlistItemEntry[] {
  return list.filter((entry) => entry.productId !== productId);
}

export function updateWishlistTenure(
  list: WishlistItemEntry[],
  productId: string,
  tenure: TenureMonths
): WishlistItemEntry[] {
  const cleanTenure = sanitizeTenure(tenure, 12);
  return list.map((entry) =>
    entry.productId === productId ? { ...entry, tenure: cleanTenure } : entry
  );
}

export function resolveWishlistProducts(
  list: WishlistItemEntry[],
  catalogProducts: RentalProduct[]
): ResolvedWishlistItem[] {
  const byId = new Map(catalogProducts.map((p) => [p.id, p]));
  const resolved: ResolvedWishlistItem[] = [];

  for (const entry of list) {
    const product = byId.get(entry.productId);
    if (!product) continue;
    const monthlyRent = getRentByTenure(product, entry.tenure);
    const threeMonthRent = getRentByTenure(product, 3);
    const monthlySavingsVs3M = Math.max(0, threeMonthRent - monthlyRent);
    resolved.push({
      entry,
      product,
      monthlyRent,
      threeMonthRent,
      monthlySavingsVs3M,
      securityDeposit: product.securityDeposit,
      outOfStock: product.stockCount <= 0,
    });
  }

  return resolved;
}

export function addOrIncrementCartItem<T extends WishlistCartItemLike>(
  cart: T[],
  product: RentalProduct,
  tenure: TenureMonths
): T[] {
  const idx = cart.findIndex((item) => item.product.id === product.id && item.tenure === tenure);
  if (idx > -1) {
    const copy = [...cart];
    copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
    return copy;
  }
  return [...cart, { product, tenure, quantity: 1 } as T];
}

export function moveCartItemToWishlist<T extends WishlistCartItemLike>(
  cart: T[],
  wishlist: WishlistItemEntry[],
  cartIndex: number,
  nowIso: string = new Date().toISOString()
): {
  nextCart: T[];
  nextWishlist: WishlistItemEntry[];
  movedItem: T | null;
} {
  if (cartIndex < 0 || cartIndex >= cart.length) {
    return { nextCart: cart, nextWishlist: wishlist, movedItem: null };
  }
  const movedItem = cart[cartIndex];
  const nextCart = cart.filter((_, i) => i !== cartIndex);
  const { nextList: nextWishlist } = upsertWishlistEntry(
    wishlist,
    movedItem.product.id,
    movedItem.tenure,
    nowIso
  );
  return { nextCart, nextWishlist, movedItem };
}

export function moveWishlistItemToCart<T extends WishlistCartItemLike>(
  wishlist: WishlistItemEntry[],
  cart: T[],
  product: RentalProduct,
  tenure: TenureMonths
): {
  nextWishlist: WishlistItemEntry[];
  nextCart: T[];
  moved: boolean;
} {
  if (product.stockCount <= 0) {
    return { nextWishlist: wishlist, nextCart: cart, moved: false };
  }
  const nextCart = addOrIncrementCartItem(cart, product, tenure);
  const nextWishlist = removeWishlistEntry(wishlist, product.id);
  return { nextWishlist, nextCart, moved: true };
}

export function moveAllWishlistToCart<T extends WishlistCartItemLike>(
  wishlist: WishlistItemEntry[],
  cart: T[],
  catalogProducts: RentalProduct[]
): {
  nextWishlist: WishlistItemEntry[];
  nextCart: T[];
  movedCount: number;
  skippedOutOfStockCount: number;
} {
  const resolved = resolveWishlistProducts(wishlist, catalogProducts);
  let nextCart = [...cart];
  const remainingWishlist: WishlistItemEntry[] = [];
  let movedCount = 0;
  let skippedOutOfStockCount = 0;

  for (const item of resolved) {
    if (item.outOfStock) {
      remainingWishlist.push(item.entry);
      skippedOutOfStockCount += 1;
      continue;
    }
    nextCart = addOrIncrementCartItem(nextCart, item.product, item.entry.tenure);
    movedCount += 1;
  }

  return {
    nextWishlist: remainingWishlist,
    nextCart,
    movedCount,
    skippedOutOfStockCount,
  };
}

export function computeWishlistTotals(items: ResolvedWishlistItem[]): {
  totalMonthlyRent: number;
  totalDeposit: number;
  inStockCount: number;
} {
  return items.reduce(
    (acc, item) => ({
      totalMonthlyRent: acc.totalMonthlyRent + item.monthlyRent,
      totalDeposit: acc.totalDeposit + item.securityDeposit,
      inStockCount: acc.inStockCount + (item.outOfStock ? 0 : 1),
    }),
    { totalMonthlyRent: 0, totalDeposit: 0, inStockCount: 0 }
  );
}
