import React from 'react';
import {
  ArrowRight,
  Heart,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { RentalProduct, TenureMonths } from '../data/initialData';
import {
  ResolvedWishlistItem,
  computeWishlistTotals,
} from '../utils/wishlistHelpers';
import { ProductImage } from './ProductImage';

interface WishlistDrawerProps {
  isOpen: boolean;
  items: ResolvedWishlistItem[];
  totalCartItems: number;
  pincodeInput: string;
  onClose: () => void;
  onSwitchToCart: () => void;
  onSelectProduct: (product: RentalProduct) => void;
  onChangeTenure: (productId: string, tenure: TenureMonths) => void;
  onRemoveItem: (productId: string) => void;
  onMoveToCart: (product: RentalProduct, tenure: TenureMonths) => void;
  onOrderNow: (product: RentalProduct, tenure: TenureMonths) => void;
  onMoveAllToCart: () => void;
  onClearWishlist: () => void;
}

const TENURE_OPTIONS: TenureMonths[] = [3, 6, 12, 24];

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  items,
  totalCartItems,
  pincodeInput,
  onClose,
  onSwitchToCart,
  onSelectProduct,
  onChangeTenure,
  onRemoveItem,
  onMoveToCart,
  onOrderNow,
  onMoveAllToCart,
  onClearWishlist,
}) => {
  if (!isOpen) return null;

  const totals = computeWishlistTotals(items);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Your Rentmojo Wishlist"
        data-testid="wishlist-drawer"
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between"
      >
        {/* Top Sticky Header + Seamless Bag / Wishlist Switcher */}
        <div className="px-5 pt-4 pb-3.5 border-b border-slate-200 bg-white space-y-3 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Heart className="w-4.5 h-4.5 text-[#DC3226] fill-[#DC3226] shrink-0" />
                <h2 className="text-base font-bold text-[#111827] tracking-tight">
                  Your Wishlist ({items.length})
                </h2>
              </div>
              <p className="text-xs text-[#0F766E] font-medium mt-0.5">
                Compare tenures &amp; get 48h delivery to Pincode {pincodeInput}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close wishlist"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Clean Segmented Switcher between Rental Bag & Wishlist */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={onSwitchToCart}
              className="py-2 px-3 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#111827] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
              <span>Rental Bag ({totalCartItems})</span>
            </button>
            <button
              type="button"
              aria-current="page"
              className="py-2 px-3 rounded-lg text-xs font-semibold bg-white text-[#DC3226] shadow-2xs flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Heart className="w-3.5 h-3.5 fill-[#DC3226] shrink-0" />
              <span>Wishlist ({items.length})</span>
            </button>
          </div>
        </div>

        {/* Scrollable Wishlist Items Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFBFD]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-10 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FFF5F5] border border-[#FADCD9] text-[#DC3226] flex items-center justify-center">
                <Heart className="w-7 h-7" />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <h3 className="text-base font-bold text-[#111827]">
                  Your wishlist is empty
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Tap <strong>Wishlist</strong> on any smartphone, laptop, appliance, or furniture
                  item to save it here and compare monthly plans anytime.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold transition-colors shadow-2xs whitespace-nowrap"
                >
                  Explore Top Rentals
                </button>
                {totalCartItems > 0 && (
                  <button
                    type="button"
                    onClick={onSwitchToCart}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    View Rental Bag ({totalCartItems})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {items.length} saved {items.length === 1 ? 'rental' : 'rentals'}
                </span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={onClearWishlist}
                    className="text-xs font-medium text-slate-500 hover:text-[#DC3226] transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {items.map((item) => {
                const { product, entry, monthlyRent, monthlySavingsVs3M, outOfStock } = item;
                return (
                  <article
                    key={product.id}
                    data-testid={`wishlist-item-${product.id}`}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                  >
                    {/* Top Row: Thumbnail + Metadata + Title + Remove */}
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        aria-label={`View details for ${product.name}`}
                        className="w-20 h-20 rounded-xl bg-[#F8F9FA] border border-slate-200/80 p-2 flex items-center justify-center shrink-0 hover:border-[#DC3226]/40 transition-colors"
                      >
                        <ProductImage
                          src={product.imageUrl}
                          alt={product.name}
                          brand={product.brand}
                          className="w-full h-full object-contain"
                        />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
                          <span className="truncate capitalize">
                            {product.brand} · {product.subCategory || product.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Remove ${product.name} from wishlist`}
                            title="Remove from Wishlist"
                            className="p-1 -mr-1 text-slate-400 hover:text-[#DC3226] transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="text-left text-[13.5px] font-bold text-[#111827] hover:text-[#DC3226] transition-colors leading-snug line-clamp-2"
                        >
                          {product.name}
                        </button>

                        <div className="flex items-center gap-1.5 text-[11px] font-medium pt-0.5">
                          <Truck className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                          <span className={outOfStock ? 'text-red-600' : 'text-[#0F766E]'}>
                            {outOfStock ? 'Currently Out of Stock' : '48h Express Delivery'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Tenure Switcher + Live Rent Pricing */}
                    <div className="pt-3 border-t border-slate-100 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">
                          Select Tenure
                        </span>
                        <div
                          role="group"
                          aria-label={`Tenure plan for ${product.name}`}
                          className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100"
                        >
                          {TENURE_OPTIONS.map((t) => {
                            const active = entry.tenure === t;
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => onChangeTenure(product.id, t)}
                                className={`px-2 py-1 rounded-md text-[11px] font-semibold tabular-nums transition-colors ${
                                  active
                                    ? 'bg-white text-[#DC3226] shadow-2xs'
                                    : 'text-slate-600 hover:text-[#111827]'
                                }`}
                              >
                                {t}M
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="text-lg font-bold tabular-nums text-[#111827] tracking-[-0.02em]">
                            ₹{monthlyRent.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs font-normal text-slate-500 ml-0.5">/mo</span>
                          {monthlySavingsVs3M > 0 && (
                            <span className="ml-2 text-[11px] font-semibold text-[#0F766E] tabular-nums">
                              Save ₹{monthlySavingsVs3M.toLocaleString('en-IN')}/mo
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 tabular-nums shrink-0">
                          Deposit ₹{product.securityDeposit.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Primary Actions: Move to Cart + Order Now */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => onMoveToCart(product, entry.tenure)}
                        className="py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 text-[#111827] text-xs font-semibold transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                        <span>Move to Cart</span>
                      </button>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => onOrderNow(product, entry.tenure)}
                        className="py-2.5 px-3 rounded-xl bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-semibold transition-colors disabled:opacity-40 shadow-2xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <span>Order Now</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </>
          )}
        </div>

        {/* Sticky Bottom Summary & Bulk Move CTA */}
        {items.length > 0 && (
          <div className="px-5 pt-4 pb-20 sm:pb-5 border-t border-slate-200 bg-white space-y-3 shrink-0">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Saved Rentals Monthly Total</span>
              <span className="text-sm font-bold tabular-nums text-[#111827]">
                ₹{totals.totalMonthlyRent.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-slate-500">/mo</span>
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Refundable Security Deposit</span>
              <span className="font-semibold tabular-nums text-[#1F2937]">
                ₹{totals.totalDeposit.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              disabled={totals.inStockCount === 0}
              onClick={onMoveAllToCart}
              className="w-full py-3 px-4 rounded-xl bg-[#111827] hover:bg-[#1F2937] text-white text-xs sm:text-[13px] font-semibold transition-colors disabled:opacity-40 flex items-center justify-center gap-2 shadow-xs"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>
                Move All to Cart ({totals.inStockCount}{' '}
                {totals.inStockCount === 1 ? 'Item' : 'Items'})
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
