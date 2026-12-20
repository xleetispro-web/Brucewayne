import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS, RentalProduct, TenureMonths } from '../data/initialData';
import {
  MOBILE_OFFER_BASELINES,
  applyBuiltInMobileSpecialOffer,
  calculateDiscountPercent,
  computeCartSavingsSummary,
  getDepositOfferBreakdown,
  getTenureOfferBreakdown,
  normalizeCatalogProducts,
} from './productPricingHelpers';

test('calculateDiscountPercent returns accurate rounded percentages and handles edge cases', () => {
  assert.equal(calculateDiscountPercent(5699, 1999), 65);
  assert.equal(calculateDiscountPercent(4999, 1999), 60);
  assert.equal(calculateDiscountPercent(4199, 1999), 52);
  assert.equal(calculateDiscountPercent(3599, 1999), 44);
  assert.equal(calculateDiscountPercent(5999, 0), 100);
  assert.equal(calculateDiscountPercent(1999, 1999), 0);
  assert.equal(calculateDiscountPercent(1999, 2500), 0);
});

test('all 11 phones in MOBILE_OFFER_BASELINES offer ₹1,999/mo or lower on 3M/6M/12M/24M and ₹0 No Deposit with accurate % OFF', () => {
  const tenures: TenureMonths[] = [3, 6, 12, 24];

  for (const [id, baseline] of Object.entries(MOBILE_OFFER_BASELINES)) {
    const product: RentalProduct = {
      id,
      name: id,
      category: 'mobiles',
      brand: 'Test',
      shortSpec: 'Spec',
      description: 'Desc',
      imageUrl: 'https://example.com/p.jpg',
      rent3m: baseline.offerRent3m,
      rent6m: baseline.offerRent6m,
      rent12m: baseline.offerRent12m,
      rent24m: baseline.offerRent24m,
      securityDeposit: baseline.offerDeposit,
      originalRent3m: baseline.originalRent3m,
      originalRent6m: baseline.originalRent6m,
      originalRent12m: baseline.originalRent12m,
      originalRent24m: baseline.originalRent24m,
      originalSecurityDeposit: baseline.originalSecurityDeposit,
      stockCount: 10,
      featured: true,
      deliveryHours: 48,
    };

    for (const t of tenures) {
      const breakdown = getTenureOfferBreakdown(product, t);
      assert.equal(breakdown.hasOffer, true, `${id} ${t}M should have an active discount`);
      assert.ok(breakdown.rent <= 1999, `${id} ${t}M rent should be <= ₹1,999`);
      assert.ok(
        breakdown.discountPercent >= 5 && breakdown.discountPercent <= 90,
        `${id} ${t}M discountPercent (${breakdown.discountPercent}%) should be valid`
      );
    }

    const dep = getDepositOfferBreakdown(product);
    assert.equal(dep.deposit, 0);
    assert.equal(dep.isNoDeposit, true);
    assert.equal(dep.hasDepositDiscount, true);
    assert.equal(dep.discountPercent, 100);
    assert.equal(dep.originalDeposit, baseline.originalSecurityDeposit);
  }
});

test('applyBuiltInMobileSpecialOffer upgrades legacy Firestore phone prices while preserving custom Admin overrides', () => {
  const legacyIphone: RentalProduct = {
    ...INITIAL_PRODUCTS[0],
    rent3m: 5699,
    rent6m: 4999,
    rent12m: 4199,
    rent24m: 3599,
    securityDeposit: 5999,
    stockCount: 7,
  };
  delete legacyIphone.originalRent3m;
  delete legacyIphone.originalSecurityDeposit;

  const upgraded = applyBuiltInMobileSpecialOffer(legacyIphone);
  assert.equal(upgraded.rent3m, 1999);
  assert.equal(upgraded.rent6m, 1999);
  assert.equal(upgraded.rent12m, 1999);
  assert.equal(upgraded.rent24m, 1999);
  assert.equal(upgraded.securityDeposit, 0);
  assert.equal(upgraded.originalRent3m, 5699);
  assert.equal(upgraded.originalSecurityDeposit, 5999);
  assert.equal(upgraded.stockCount, 7);

  // Admin explicitly sets custom price (e.g., 2499 rent, 1000 deposit) -> must be preserved
  const adminCustomized: RentalProduct = {
    ...INITIAL_PRODUCTS[0],
    rent3m: 2999,
    rent6m: 2699,
    rent12m: 2499,
    rent24m: 2199,
    securityDeposit: 1000,
    updatedBy: 'admin_master_key',
  };
  const preserved = applyBuiltInMobileSpecialOffer(adminCustomized);
  assert.equal(preserved.rent12m, 2499);
  assert.equal(preserved.securityDeposit, 1000);
  assert.equal(preserved.originalRent12m, 4199);
});

test('computeCartSavingsSummary totals discounted rent, original rent, and zero-deposit savings accurately', () => {
  const iphone = applyBuiltInMobileSpecialOffer({
    ...INITIAL_PRODUCTS[0],
    rent3m: 1999,
    rent6m: 1999,
    rent12m: 1999,
    rent24m: 1999,
    securityDeposit: 0,
  });

  const summary = computeCartSavingsSummary([{ product: iphone, tenure: 12, quantity: 2 }]);
  assert.equal(summary.monthlyRentTotal, 3998);
  assert.equal(summary.originalMonthlyRentTotal, 8398);
  assert.equal(summary.monthlySavingsTotal, 4400);
  assert.equal(summary.refundableDepositTotal, 0);
  assert.equal(summary.originalDepositTotal, 11998);
  assert.equal(summary.depositSavingsTotal, 11998);
  assert.equal(summary.allNoDeposit, true);

  const normalized = normalizeCatalogProducts([iphone]);
  assert.equal(normalized.length, 1);
});
