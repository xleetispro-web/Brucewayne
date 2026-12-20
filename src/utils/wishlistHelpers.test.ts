import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS, getRentByTenure } from '../data/initialData';
import {
  WishlistCartItemLike,
  WishlistItemEntry,
  computeWishlistTotals,
  isProductWishlisted,
  moveAllWishlistToCart,
  moveCartItemToWishlist,
  moveWishlistItemToCart,
  resolveWishlistProducts,
  sanitizeStoredWishlist,
  toggleWishlistEntry,
  updateWishlistTenure,
  upsertWishlistEntry,
} from './wishlistHelpers';

test('toggleWishlistEntry adds and removes products cleanly without duplicates', () => {
  const p1 = INITIAL_PRODUCTS[0];
  const first = toggleWishlistEntry([], p1.id, 12, '2026-12-01T00:00:00.000Z');
  assert.equal(first.action, 'added');
  assert.equal(first.nextList.length, 1);
  assert.equal(isProductWishlisted(first.nextList, p1.id), true);

  const second = toggleWishlistEntry(first.nextList, p1.id, 12);
  assert.equal(second.action, 'removed');
  assert.equal(second.nextList.length, 0);
  assert.equal(isProductWishlisted(second.nextList, p1.id), false);
});

test('upsertWishlistEntry refreshes tenure and prevents duplicate product entries', () => {
  const p1 = INITIAL_PRODUCTS[0];
  const p2 = INITIAL_PRODUCTS[1];
  const initial: WishlistItemEntry[] = [
    { productId: p1.id, tenure: 6, addedAtIso: '2026-12-01T00:00:00.000Z' },
    { productId: p2.id, tenure: 12, addedAtIso: '2026-12-01T00:01:00.000Z' },
  ];

  const updated = upsertWishlistEntry(initial, p1.id, 24, '2026-12-01T00:05:00.000Z');
  assert.equal(updated.wasAlreadyPresent, true);
  assert.equal(updated.nextList.length, 2);
  assert.equal(updated.nextList[0].productId, p1.id);
  assert.equal(updated.nextList[0].tenure, 24);
});

test('updateWishlistTenure and resolveWishlistProducts compute live rent and savings vs 3M', () => {
  const laptop = INITIAL_PRODUCTS.find((p) => p.category === 'laptops') || INITIAL_PRODUCTS[0];
  const initial: WishlistItemEntry[] = [
    { productId: laptop.id, tenure: 3, addedAtIso: '2026-12-01T00:00:00.000Z' },
  ];
  const upgraded = updateWishlistTenure(initial, laptop.id, 24);
  const resolved = resolveWishlistProducts(upgraded, INITIAL_PRODUCTS);

  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].monthlyRent, getRentByTenure(laptop, 24));
  assert.equal(
    resolved[0].monthlySavingsVs3M,
    Math.max(0, getRentByTenure(laptop, 3) - getRentByTenure(laptop, 24))
  );
  assert.ok(resolved[0].monthlySavingsVs3M > 0);

  const mobile = INITIAL_PRODUCTS[0];
  const resolvedMobile = resolveWishlistProducts(
    [{ productId: mobile.id, tenure: 12, addedAtIso: '2026-12-01T00:00:00.000Z' }],
    INITIAL_PRODUCTS
  );
  assert.equal(resolvedMobile[0].monthlyRent, 1999);
  assert.equal(resolvedMobile[0].securityDeposit, 0);
});

test('moveCartItemToWishlist removes item from cart and preserves chosen tenure in wishlist', () => {
  const p1 = INITIAL_PRODUCTS[0];
  const p2 = INITIAL_PRODUCTS[1];
  const cart: WishlistCartItemLike[] = [
    { product: p1, tenure: 6, quantity: 1 },
    { product: p2, tenure: 12, quantity: 2 },
  ];

  const result = moveCartItemToWishlist(cart, [], 0, '2026-12-01T02:00:00.000Z');
  assert.equal(result.movedItem?.product.id, p1.id);
  assert.equal(result.nextCart.length, 1);
  assert.equal(result.nextCart[0].product.id, p2.id);
  assert.equal(result.nextWishlist.length, 1);
  assert.equal(result.nextWishlist[0].productId, p1.id);
  assert.equal(result.nextWishlist[0].tenure, 6);
});

test('moveWishlistItemToCart moves in-stock item to cart and removes it from wishlist', () => {
  const p1 = INITIAL_PRODUCTS[0];
  const wishlist: WishlistItemEntry[] = [
    { productId: p1.id, tenure: 12, addedAtIso: '2026-12-01T02:00:00.000Z' },
  ];
  const emptyCart: WishlistCartItemLike[] = [];

  const result = moveWishlistItemToCart(wishlist, emptyCart, p1, 12);
  assert.equal(result.moved, true);
  assert.equal(result.nextWishlist.length, 0);
  assert.equal(result.nextCart.length, 1);
  assert.equal(result.nextCart[0].product.id, p1.id);
  assert.equal(result.nextCart[0].tenure, 12);
  assert.equal(result.nextCart[0].quantity, 1);
});

test('moveAllWishlistToCart moves all in-stock items and retains out-of-stock items safely', () => {
  const p1 = { ...INITIAL_PRODUCTS[0], stockCount: 5 };
  const p2 = { ...INITIAL_PRODUCTS[1], stockCount: 0 };
  const wishlist: WishlistItemEntry[] = [
    { productId: p1.id, tenure: 12, addedAtIso: '2026-12-01T02:00:00.000Z' },
    { productId: p2.id, tenure: 6, addedAtIso: '2026-12-01T02:01:00.000Z' },
  ];
  const emptyCart: WishlistCartItemLike[] = [];

  const res = moveAllWishlistToCart(wishlist, emptyCart, [p1, p2]);
  assert.equal(res.movedCount, 1);
  assert.equal(res.skippedOutOfStockCount, 1);
  assert.equal(res.nextCart.length, 1);
  assert.equal(res.nextCart[0].product.id, p1.id);
  assert.equal(res.nextWishlist.length, 1);
  assert.equal(res.nextWishlist[0].productId, p2.id);

  const totals = computeWishlistTotals(resolveWishlistProducts(wishlist, [p1, p2]));
  assert.equal(totals.inStockCount, 1);
  assert.equal(totals.totalMonthlyRent, getRentByTenure(p1, 12) + getRentByTenure(p2, 6));
});

test('sanitizeStoredWishlist ignores invalid entries and deduplicates product IDs', () => {
  const cleaned = sanitizeStoredWishlist([
    null,
    { productId: '', tenure: 12 },
    { productId: 'prod-1', tenure: 99 },
    { productId: 'prod-1', tenure: 24 },
    { productId: 'prod-2', tenure: 6, addedAtIso: '2026-12-01T00:00:00.000Z' },
  ]);
  assert.equal(cleaned.length, 2);
  assert.equal(cleaned[0].productId, 'prod-1');
  assert.equal(cleaned[0].tenure, 12);
  assert.equal(cleaned[1].productId, 'prod-2');
  assert.equal(cleaned[1].tenure, 6);
});
