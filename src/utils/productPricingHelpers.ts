import { getRentByTenure, RentalProduct, TenureMonths } from '../data/initialData';

export interface MobileOfferBaseline {
  originalRent3m: number;
  originalRent6m: number;
  originalRent12m: number;
  originalRent24m: number;
  originalSecurityDeposit: number;
  offerRent3m: number;
  offerRent6m: number;
  offerRent12m: number;
  offerRent24m: number;
  offerDeposit: number;
}

export const MOBILE_OFFER_BASELINES: Record<string, MobileOfferBaseline> = {
  prod_iphone_18_pro_max_512: {
    originalRent3m: 5699,
    originalRent6m: 4999,
    originalRent12m: 4199,
    originalRent24m: 3599,
    originalSecurityDeposit: 5999,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_iphone_18_pro_256: {
    originalRent3m: 4999,
    originalRent6m: 4399,
    originalRent12m: 3699,
    originalRent24m: 3149,
    originalSecurityDeposit: 5499,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_iphone_17_pro_max_256: {
    originalRent3m: 4799,
    originalRent6m: 4199,
    originalRent12m: 3499,
    originalRent24m: 2999,
    originalSecurityDeposit: 5200,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_iphone_17_pro_256: {
    originalRent3m: 4399,
    originalRent6m: 3799,
    originalRent12m: 3199,
    originalRent24m: 2699,
    originalSecurityDeposit: 4800,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_iphone_17_plus_256: {
    originalRent3m: 3799,
    originalRent6m: 3299,
    originalRent12m: 2699,
    originalRent24m: 2249,
    originalSecurityDeposit: 4200,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_iphone_17_128: {
    originalRent3m: 3399,
    originalRent6m: 2899,
    originalRent12m: 2399,
    originalRent24m: 1999,
    originalSecurityDeposit: 3800,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1799,
    offerDeposit: 0,
  },
  prod_iphone_16_pro_max: {
    originalRent3m: 4199,
    originalRent6m: 3699,
    originalRent12m: 3099,
    originalRent24m: 2599,
    originalSecurityDeposit: 4699,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_iphone_16_pro_256: {
    originalRent3m: 3899,
    originalRent6m: 3399,
    originalRent12m: 2799,
    originalRent24m: 2349,
    originalSecurityDeposit: 4399,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_iphone_15_128: {
    originalRent3m: 2899,
    originalRent6m: 2499,
    originalRent12m: 1999,
    originalRent24m: 1649,
    originalSecurityDeposit: 3499,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1599,
    offerRent24m: 1399,
    offerDeposit: 0,
  },
  prod_samsung_s24_ultra: {
    originalRent3m: 3999,
    originalRent6m: 3499,
    originalRent12m: 2899,
    originalRent24m: 2449,
    originalSecurityDeposit: 4499,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1999,
    offerRent24m: 1999,
    offerDeposit: 0,
  },
  prod_oneplus_12_5g: {
    originalRent3m: 2599,
    originalRent6m: 2199,
    originalRent12m: 1799,
    originalRent24m: 1499,
    originalSecurityDeposit: 2999,
    offerRent3m: 1999,
    offerRent6m: 1999,
    offerRent12m: 1499,
    offerRent24m: 1299,
    offerDeposit: 0,
  },
};

export interface TenureOfferBreakdown {
  rent: number;
  originalRent: number;
  savingsAmount: number;
  discountPercent: number;
  hasOffer: boolean;
}

export interface DepositOfferBreakdown {
  deposit: number;
  originalDeposit: number;
  savingsAmount: number;
  discountPercent: number;
  hasDepositDiscount: boolean;
  isNoDeposit: boolean;
}

export interface CartSavingsSummary {
  monthlyRentTotal: number;
  originalMonthlyRentTotal: number;
  monthlySavingsTotal: number;
  refundableDepositTotal: number;
  originalDepositTotal: number;
  depositSavingsTotal: number;
  allNoDeposit: boolean;
}

export function calculateDiscountPercent(
  originalAmount: number,
  discountedAmount: number
): number {
  if (!Number.isFinite(originalAmount) || originalAmount <= 0) return 0;
  if (!Number.isFinite(discountedAmount) || discountedAmount < 0) return 0;
  if (discountedAmount >= originalAmount) return 0;
  return Math.min(100, Math.max(1, Math.round(((originalAmount - discountedAmount) / originalAmount) * 100)));
}

export function getOriginalRentByTenure(
  product: RentalProduct,
  tenure: TenureMonths
): number {
  const baseline = MOBILE_OFFER_BASELINES[product.id];
  switch (tenure) {
    case 3:
      return product.originalRent3m ?? baseline?.originalRent3m ?? product.rent3m;
    case 6:
      return product.originalRent6m ?? baseline?.originalRent6m ?? product.rent6m;
    case 12:
      return product.originalRent12m ?? baseline?.originalRent12m ?? product.rent12m;
    case 24:
      return product.originalRent24m ?? baseline?.originalRent24m ?? product.rent24m;
  }
}

export function getTenureOfferBreakdown(
  product: RentalProduct,
  tenure: TenureMonths
): TenureOfferBreakdown {
  const rent = getRentByTenure(product, tenure);
  const originalRent = getOriginalRentByTenure(product, tenure);
  const hasOffer = originalRent > rent && rent >= 0;
  const savingsAmount = hasOffer ? originalRent - rent : 0;
  const discountPercent = hasOffer ? calculateDiscountPercent(originalRent, rent) : 0;

  return {
    rent,
    originalRent,
    savingsAmount,
    discountPercent,
    hasOffer,
  };
}

export function getOriginalDeposit(product: RentalProduct): number {
  const baseline = MOBILE_OFFER_BASELINES[product.id];
  return (
    product.originalSecurityDeposit ??
    baseline?.originalSecurityDeposit ??
    product.securityDeposit
  );
}

export function getDepositOfferBreakdown(product: RentalProduct): DepositOfferBreakdown {
  const deposit = Math.max(0, Number(product.securityDeposit) || 0);
  const originalDeposit = Math.max(deposit, Number(getOriginalDeposit(product)) || 0);
  const hasDepositDiscount = originalDeposit > deposit;
  const savingsAmount = hasDepositDiscount ? originalDeposit - deposit : 0;
  const discountPercent = hasDepositDiscount
    ? calculateDiscountPercent(originalDeposit, deposit)
    : 0;
  const isNoDeposit = deposit === 0;

  return {
    deposit,
    originalDeposit,
    savingsAmount,
    discountPercent,
    hasDepositDiscount,
    isNoDeposit,
  };
}

export function applyBuiltInMobileSpecialOffer(product: RentalProduct): RentalProduct {
  const baseline = MOBILE_OFFER_BASELINES[product.id];
  if (!baseline) return product;

  const isLegacySeed =
    (product.rent3m === baseline.originalRent3m &&
      product.rent6m === baseline.originalRent6m &&
      product.rent12m === baseline.originalRent12m &&
      product.rent24m === baseline.originalRent24m) ||
    (product.rent12m === baseline.originalRent12m &&
      product.securityDeposit === baseline.originalSecurityDeposit);

  return {
    ...product,
    rent3m: isLegacySeed ? baseline.offerRent3m : product.rent3m,
    rent6m: isLegacySeed ? baseline.offerRent6m : product.rent6m,
    rent12m: isLegacySeed ? baseline.offerRent12m : product.rent12m,
    rent24m: isLegacySeed ? baseline.offerRent24m : product.rent24m,
    securityDeposit: isLegacySeed ? baseline.offerDeposit : product.securityDeposit,
    originalRent3m: product.originalRent3m ?? baseline.originalRent3m,
    originalRent6m: product.originalRent6m ?? baseline.originalRent6m,
    originalRent12m: product.originalRent12m ?? baseline.originalRent12m,
    originalRent24m: product.originalRent24m ?? baseline.originalRent24m,
    originalSecurityDeposit:
      product.originalSecurityDeposit ?? baseline.originalSecurityDeposit,
    specialOfferBadge: product.specialOfferBadge || 'Special Offer',
  };
}

export function normalizeCatalogProducts(products: RentalProduct[]): RentalProduct[] {
  return products.map((prod) => applyBuiltInMobileSpecialOffer(prod));
}

export function computeCartSavingsSummary(
  items: Array<{ product: RentalProduct; tenure: TenureMonths; quantity: number }>
): CartSavingsSummary {
  let monthlyRentTotal = 0;
  let originalMonthlyRentTotal = 0;
  let refundableDepositTotal = 0;
  let originalDepositTotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.quantity) || 0);
    if (qty === 0) continue;
    const rentOffer = getTenureOfferBreakdown(item.product, item.tenure);
    const depositOffer = getDepositOfferBreakdown(item.product);
    monthlyRentTotal += rentOffer.rent * qty;
    originalMonthlyRentTotal += Math.max(rentOffer.rent, rentOffer.originalRent) * qty;
    refundableDepositTotal += depositOffer.deposit * qty;
    originalDepositTotal += Math.max(depositOffer.deposit, depositOffer.originalDeposit) * qty;
  }

  return {
    monthlyRentTotal,
    originalMonthlyRentTotal,
    monthlySavingsTotal: Math.max(0, originalMonthlyRentTotal - monthlyRentTotal),
    refundableDepositTotal,
    originalDepositTotal,
    depositSavingsTotal: Math.max(0, originalDepositTotal - refundableDepositTotal),
    allNoDeposit: items.length > 0 && refundableDepositTotal === 0,
  };
}
