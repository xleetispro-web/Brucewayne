import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Heart,
  Layers,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import {
  RentalProduct,
  TenureMonths,
  formatGuaranteed48hDate,
} from '../data/initialData';
import {
  FULL_TERMS_SECTIONS,
  MOJO_SECURED_LOGO_FALLBACK,
  MOJO_SECURED_LOGO_URL,
  getCancellationAndReturnPolicies,
  getMojoSecuredForProduct,
} from '../utils/catalogHelpers';
import { getEnrichedProductProfile } from '../utils/productDetailsHelpers';
import {
  ZoomViewportState,
  ensureMinimumProductGallery,
} from '../utils/productGalleryHelpers';
import { AmazonStyleImageZoom } from './AmazonStyleImageZoom';
import { ProductImage } from './ProductImage';
import {
  getDepositOfferBreakdown,
  getTenureOfferBreakdown,
} from '../utils/productPricingHelpers';

interface ProductDetailModalProps {
  product: RentalProduct;
  initialImageIndex?: number;
  selectedTenure: TenureMonths;
  onSelectTenure: (tenure: TenureMonths) => void;
  selectedCity: string;
  pincodeInput: string;
  onClose: () => void;
  onRentNow: (product: RentalProduct, tenure: TenureMonths) => void;
  onAddToCart: (product: RentalProduct, tenure: TenureMonths) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: RentalProduct, tenure: TenureMonths) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialImageIndex = 0,
  selectedTenure,
  onSelectTenure,
  selectedCity,
  pincodeInput,
  onClose,
  onRentNow,
  onAddToCart,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const gallerySlides = useMemo(() => ensureMinimumProductGallery(product), [product]);
  const [hoverZoomPreview, setHoverZoomPreview] = useState<{
    active: boolean;
    imageUrl: string;
    label: string;
    viewport: ZoomViewportState;
  } | null>(null);
  const [openPolicyId, setOpenPolicyId] = useState<string>('pre_delivery_cancel');
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  const selectedRentOffer = getTenureOfferBreakdown(product, selectedTenure);
  const selectedRent = selectedRentOffer.rent;
  const depositOffer = getDepositOfferBreakdown(product);
  const policies = useMemo(
    () => getCancellationAndReturnPolicies(product, selectedTenure),
    [product, selectedTenure]
  );
  const mojoSecured = useMemo(() => getMojoSecuredForProduct(product), [product]);
  const enriched = useMemo(() => getEnrichedProductProfile(product), [product]);

  const quickSpecs = useMemo(() => enriched.technicalSpecs.slice(0, 4), [enriched.technicalSpecs]);

  const benefitIcons = [
    <CheckCircle2 key="q" className="w-4 h-4 text-[#0D9488] shrink-0" />,
    <Sparkles key="s" className="w-4 h-4 text-[#0D9488] shrink-0" />,
    <Wrench key="m" className="w-4 h-4 text-[#0D9488] shrink-0" />,
    <ShieldCheck key="d" className="w-4 h-4 text-[#0D9488] shrink-0" />,
  ];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-2.5 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="w-full max-w-5xl max-h-[93vh] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col my-auto"
      >
        {/* Sticky Top Breadcrumb Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-slate-200 bg-white shrink-0">
          <div className="text-xs font-medium text-slate-500 truncate min-w-0">
            <span className="font-bold text-[#111827]">{product.brand}</span>
            <span className="mx-1.5 text-slate-300">/</span>
            <span className="capitalize">{product.category}</span>
            {product.subCategory && (
              <>
                <span className="mx-1.5 text-slate-300">/</span>
                <span className="text-[#DC3226] font-semibold">{product.subCategory}</span>
              </>
            )}
            <span className="hidden sm:inline text-slate-400">
              {' '}
              · {enriched.condition.conditionTag} · Mojo Secured
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 divide-y divide-slate-200">
          {/* 1. MAIN CONTIGUOUS PURCHASE MODULE */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 p-4 sm:p-6">
            {/* Left Column: Attractive Above-Photo Product Title + Zoom Gallery + Assurance Strips */}
            <div className="md:col-span-6 space-y-3.5 min-w-0">
              {/* Dedicated Attractive Product Title Space Above Photo (First Thing Seen on Mobile & Web) */}
              <div
                data-testid="pdp-above-photo-title"
                className="pb-3 border-b border-slate-100 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold">
                  <div className="flex items-center gap-1.5 min-w-0 truncate">
                    <span className="text-[#DC3226] font-bold uppercase tracking-wider shrink-0">
                      {product.brand}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`truncate ${
                        enriched.condition.isBrandNew ? 'text-[#047857]' : 'text-[#0F766E]'
                      }`}
                    >
                      {enriched.condition.conditionTag}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 hidden sm:inline">
                      ·
                    </span>
                    <span className="text-slate-500 hidden sm:inline truncate">Mojo Secured</span>
                  </div>
                  <span className="md:hidden text-xs font-bold tabular-nums text-[#111827] shrink-0 whitespace-nowrap">
                    ₹{selectedRent.toLocaleString('en-IN')}
                    <span className="text-[11px] font-normal text-slate-500">/mo</span>
                  </span>
                </div>

                <h1 className="text-[19px] sm:text-[21px] font-bold text-[#111827] tracking-[-0.02em] leading-snug text-balance">
                  {product.name}
                </h1>

                <div className="flex items-center gap-2.5 pt-0.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-8 h-[2.5px] bg-[#DC3226] rounded-full shrink-0"
                  />
                  <span className="text-[11.5px] font-medium text-slate-500 truncate">
                    {product.shortSpec}
                  </span>
                </div>
              </div>

              <AmazonStyleImageZoom
                productName={product.name}
                brand={product.brand}
                slides={gallerySlides}
                initialIndex={initialImageIndex}
                onZoomPreviewChange={setHoverZoomPreview}
              />

              {/* 48-Hour Delivery Strip */}
              <div className="p-3.5 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] text-xs text-slate-700 flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-[#111827]">Guaranteed 48-Hour Delivery &amp; Setup</strong> to{' '}
                  <span className="font-semibold text-[#111827]">{selectedCity}</span> (Pincode{' '}
                  <span className="font-mono font-semibold text-[#111827]">{pincodeInput}</span>) by{' '}
                  <strong className="text-[#0F766E]">{formatGuaranteed48hDate()}</strong>.
                </div>
              </div>

              {/* Hassle-Free Return If Not Satisfied Strip */}
              <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200 text-xs text-slate-700 flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-[#DC3226] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-[#111827]">
                    {enriched.hassleFreeReturn.title}
                  </strong>
                  <span className="text-slate-500">
                    {' '}
                    — Inspect at your doorstep on delivery. Return on the spot for an instant 100%
                    refund or free replacement, no questions asked.
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Condition Kicker, Title, Quick Specs, Tenure & CTAs */}
            <div className="md:col-span-6 relative flex flex-col justify-between space-y-5 min-w-0">
              {/* Amazon.in-Style Magnified Zoom Preview Pane (Desktop Hover) */}
              {hoverZoomPreview?.active && (
                <div
                  data-testid="amazon-zoom-preview-pane"
                  aria-hidden="true"
                  className="hidden md:flex flex-col absolute inset-x-0 top-0 h-[430px] z-30 rounded-2xl border border-slate-300 bg-white shadow-2xl overflow-hidden pointer-events-none"
                >
                  <div className="flex-1 w-full h-full overflow-hidden bg-white flex items-center justify-center p-4">
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{
                        transform: 'scale(2.6)',
                        transformOrigin: `${hoverZoomPreview.viewport.bgXPercent}% ${hoverZoomPreview.viewport.bgYPercent}%`,
                      }}
                    >
                      <ProductImage
                        src={hoverZoomPreview.imageUrl}
                        alt={`${product.name} magnified zoom preview`}
                        brand={product.brand}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="px-3.5 py-2 border-t border-slate-200 bg-slate-50/95 flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span className="truncate">{hoverZoomPreview.label} · Magnified View</span>
                    <span className="font-mono text-[#DC3226] shrink-0">2.6x Zoom</span>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="hidden md:block">
                  {/* Clean Unboxed Condition & Mojo Secured Kicker */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold mb-1.5">
                    <span
                      className={
                        enriched.condition.isBrandNew ? 'text-[#047857]' : 'text-[#0F766E]'
                      }
                    >
                      {enriched.condition.gradeTitle}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-600">Mojo Secured Included</span>
                  </div>

                  <h2
                    data-testid="pdp-right-column-title"
                    className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight leading-snug text-balance"
                  >
                    {product.name}
                  </h2>
                  <p className="text-xs font-medium text-slate-500 mt-1.5">{product.shortSpec}</p>
                </div>

                {/* Mobile-Only Compact Plan & Grade Lead-In (Title is Already Prominently Above Photo) */}
                <div className="md:hidden pt-1 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold">
                    <span
                      className={
                        enriched.condition.isBrandNew ? 'text-[#047857]' : 'text-[#0F766E]'
                      }
                    >
                      {enriched.condition.gradeTitle}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-600">Mojo Secured Included</span>
                  </div>
                </div>

                <p className="text-[13px] text-slate-600 leading-relaxed">
                  {product.description}
                </p>

                {/* Quick-Glance Core Specs (Populated for EVERY Product — Phones, Laptops, Furniture, Appliances) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 py-3 px-4 rounded-xl bg-[#FAFAFA] border border-slate-200 text-xs">
                  {quickSpecs.map((spec) => (
                    <div key={spec.label} className="min-w-0">
                      <span className="text-[11px] font-medium text-slate-500 block">
                        {spec.label}
                      </span>
                      <span className="font-semibold text-[#111827] leading-snug block mt-0.5">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Tenure Comparison Matrix */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between text-xs gap-x-2 gap-y-0.5">
                    <span className="font-bold text-[#111827]">
                      How long do you want to rent this for?
                    </span>
                    <span className="text-[11px] font-medium text-[#0F766E] shrink-0">
                      Longer tenure = Lower rent
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {([3, 6, 12, 24] as TenureMonths[]).map((t) => {
                      const tOffer = getTenureOfferBreakdown(product, t);
                      const active = selectedTenure === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => onSelectTenure(t)}
                          className={`p-2.5 rounded-xl border text-center transition-colors min-h-[76px] flex flex-col items-center justify-center gap-1 ${
                            active
                              ? 'bg-[#DC3226] text-white border-[#DC3226] shadow-xs'
                              : 'bg-white text-slate-800 border-slate-200 hover:border-[#DC3226]/50 hover:bg-[#FFF5F5]'
                          }`}
                        >
                          <span className="text-[11px] font-semibold whitespace-nowrap leading-none">
                            {t} Months
                          </span>
                          <div className="flex items-baseline justify-center gap-1 whitespace-nowrap">
                            {tOffer.hasOffer && (
                              <span
                                className={`text-[10.5px] line-through tabular-nums ${
                                  active ? 'text-white/70' : 'text-slate-400'
                                }`}
                              >
                                ₹{tOffer.originalRent.toLocaleString('en-IN')}
                              </span>
                            )}
                            <span className="text-[13.5px] font-bold tabular-nums tracking-[-0.01em]">
                              ₹{tOffer.rent.toLocaleString('en-IN')}
                              <span
                                className={`text-[11px] font-normal ${
                                  active ? 'text-white/85' : 'text-slate-500'
                                }`}
                              >
                                /m
                              </span>
                            </span>
                          </div>
                          {tOffer.hasOffer && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap leading-tight ${
                                active
                                  ? 'bg-white/20 text-white'
                                  : 'bg-[#FFF0EE] text-[#DC3226]'
                              }`}
                            >
                              {tOffer.discountPercent}% OFF
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pricing & Refundable / No-Deposit Discount Breakdown */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#FAFAFA] border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-medium text-slate-500">
                        Monthly Rent ({selectedTenure}M)
                      </span>
                      {selectedRentOffer.hasOffer && (
                        <span className="text-[10.5px] font-bold text-[#DC3226] bg-[#FFF0EE] px-2 py-0.5 rounded-md border border-[#FADCD9]">
                          {selectedRentOffer.discountPercent}% OFF
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                      <div className="text-lg sm:text-[22px] font-bold tabular-nums text-[#111827] tracking-[-0.02em] leading-tight whitespace-nowrap">
                        ₹{selectedRent.toLocaleString('en-IN')}
                        <span className="text-xs font-normal text-slate-500 ml-0.5">/mo</span>
                      </div>
                      {selectedRentOffer.hasOffer && (
                        <span className="text-xs sm:text-sm line-through text-slate-400 tabular-nums">
                          ₹{selectedRentOffer.originalRent.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#0F766E] block mt-0.5">
                      {selectedRentOffer.hasOffer
                        ? `Save ₹${selectedRentOffer.savingsAmount.toLocaleString('en-IN')}/mo · Zero maintenance fees`
                        : 'Zero hidden maintenance fees'}
                    </span>
                  </div>
                  <div className="border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-4 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-medium text-slate-500">
                        {depositOffer.isNoDeposit ? 'Security Deposit' : 'Refundable Deposit'}
                      </span>
                      {depositOffer.isNoDeposit && depositOffer.hasDepositDiscount && (
                        <span className="text-[10.5px] font-bold text-[#047857] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          No Deposit · 100% OFF
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                      <div
                        className={`text-lg sm:text-[22px] font-bold tabular-nums tracking-[-0.02em] leading-tight whitespace-nowrap ${
                          depositOffer.isNoDeposit ? 'text-[#047857]' : 'text-[#111827]'
                        }`}
                      >
                        ₹{depositOffer.deposit.toLocaleString('en-IN')}
                      </div>
                      {depositOffer.hasDepositDiscount && (
                        <span className="text-xs sm:text-sm line-through text-slate-400 tabular-nums">
                          ₹{depositOffer.originalDeposit.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#0F766E] block mt-0.5">
                      {depositOffer.isNoDeposit
                        ? depositOffer.hasDepositDiscount
                          ? `No Deposit Discount — Save ₹${depositOffer.savingsAmount.toLocaleString('en-IN')} upfront`
                          : 'Zero security deposit required'
                        : '100% refundable post return'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  disabled={product.stockCount <= 0}
                  onClick={() => onRentNow(product, selectedTenure)}
                  className="w-full py-3 px-4 min-h-[44px] text-xs sm:text-[13px] font-bold bg-[#DC3226] text-white rounded-xl hover:bg-[#B82218] transition-colors disabled:opacity-40 shadow-xs"
                >
                  Book Your Plan — 48h Express Checkout
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={product.stockCount <= 0}
                    onClick={() => onAddToCart(product, selectedTenure)}
                    className="py-2.5 px-2.5 sm:px-4 min-h-[44px] text-xs sm:text-[13px] font-semibold bg-[#1F2937] text-white rounded-xl hover:bg-[#111827] transition-colors disabled:opacity-40 whitespace-nowrap"
                  >
                    Add to Cart
                  </button>
                  {onToggleWishlist && (
                    <button
                      type="button"
                      aria-pressed={isWishlisted}
                      onClick={() => onToggleWishlist(product, selectedTenure)}
                      className={`py-2.5 px-2.5 sm:px-4 min-h-[44px] text-xs sm:text-[13px] font-semibold rounded-xl border transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        isWishlisted
                          ? 'bg-[#FFF5F5] border-[#DC3226] text-[#DC3226]'
                          : 'bg-white border-slate-300 text-slate-800 hover:border-[#DC3226] hover:text-[#DC3226] hover:bg-[#FFF5F5]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 shrink-0 ${
                          isWishlisted ? 'fill-[#DC3226] text-[#DC3226]' : ''
                        }`}
                      />
                      <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2. PRODUCT CONDITION, MOJO SECURED CERTIFICATION & HASSLE-FREE RETURN */}
          <section
            className="p-4 sm:p-6 bg-[#F8FAFC] space-y-6"
            aria-labelledby="condition-and-mojo-heading"
          >
            {/* Header Row with Mojo Secured Logo & Certified Condition Grade */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 p-2">
                  <img
                    src={MOJO_SECURED_LOGO_URL}
                    alt="Mojo Secured Official Logo"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(MOJO_SECURED_LOGO_FALLBACK)) {
                        e.currentTarget.src = MOJO_SECURED_LOGO_FALLBACK;
                      }
                    }}
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold">
                    <span
                      className={
                        enriched.condition.isBrandNew ? 'text-[#047857]' : 'text-[#0F766E]'
                      }
                    >
                      Condition: {enriched.condition.conditionTag}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-600">
                      {enriched.condition.inspectionPointsLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-[#DC3226]">Mojo Secured Included Free</span>
                  </div>
                  <h3
                    id="condition-and-mojo-heading"
                    className="text-base sm:text-lg font-bold text-[#111827] tracking-tight leading-snug"
                  >
                    {enriched.condition.headline}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-2xl">
                    {enriched.condition.summary}
                  </p>
                </div>
              </div>

              <div className="md:text-right shrink-0 text-xs">
                <div className="font-semibold text-[#111827]">Zero Repair Surprises</div>
                <div className="text-slate-500 mt-0.5">
                  Damage waiver up to{' '}
                  <span className="font-semibold text-[#111827] tabular-nums">₹10,000</span>
                </div>
              </div>
            </div>

            {/* 4-Point Condition Verification Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {enriched.condition.checkpoints.map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200/90"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      enriched.condition.isBrandNew ? 'text-[#059669]' : 'text-[#0D9488]'
                    }`}
                  />
                  <span className="text-xs font-semibold text-[#111827] leading-snug">{point}</span>
                </div>
              ))}
            </div>

            {/* Hassle-Free Return If Not Satisfied Promise Band */}
            <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3 max-w-2xl">
                <div className="w-9 h-9 rounded-lg bg-[#FFF5F5] border border-[#FADCD9] flex items-center justify-center shrink-0 mt-0.5">
                  <RotateCcw className="w-4 h-4 text-[#DC3226]" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h4 className="text-sm font-bold text-[#111827]">
                      {enriched.hassleFreeReturn.title}
                    </h4>
                    <span className="text-xs font-medium text-[#0F766E]">
                      · {enriched.hassleFreeReturn.subtitle}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    {enriched.hassleFreeReturn.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 lg:max-w-sm shrink-0">
                {enriched.hassleFreeReturn.promises.map((promise) => (
                  <div
                    key={promise}
                    className="flex items-start gap-1.5 text-[11.5px] font-medium text-slate-700"
                  >
                    <Check className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span>{promise}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mojo Secured 4-Pillar Coverage Row */}
            <div className="pt-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                <span className="text-xs font-bold text-[#111827]">
                  What Mojo Secured Covers Throughout Your Rental
                </span>
                <span className="text-[11.5px] font-medium text-slate-500">
                  Included across 3M, 6M, 12M &amp; 24M plans
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {mojoSecured.benefits.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-white border border-slate-200/90 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      {benefitIcons[idx]}
                      <h4 className="text-xs font-bold text-[#111827] leading-tight">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[11.5px] text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. PRODUCT FEATURES, TECHNICAL SPECIFICATIONS & FURNITURE MATERIAL CRAFT */}
          <section className="p-4 sm:p-6 bg-white space-y-6" aria-labelledby="features-specs-heading">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>Complete Product Breakdown</span>
                </div>
                <h3
                  id="features-specs-heading"
                  className="text-base sm:text-lg font-bold text-[#111827] tracking-tight mt-0.5"
                >
                  Key Features &amp; Technical Specifications
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Verified specifications for {product.brand} {product.subCategory || product.category}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              {/* Left: Persuasive Feature Highlights + What's Included */}
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#111827]">
                    Why Customers Choose This {product.subCategory || 'Model'}
                  </h4>
                  <ul className="space-y-2.5">
                    {enriched.featureHighlights.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-[13px] text-slate-700 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* What's Included in Your Box / Delivery */}
                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-[#111827]" />
                    <h4 className="text-sm font-bold text-[#111827]">
                      Included in Your Doorstep Delivery
                    </h4>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {enriched.whatsIncluded.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-600 leading-snug"
                      >
                        <Check className="w-3.5 h-3.5 text-[#DC3226] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right: Clean Hairline Technical Specifications Table */}
              <div className="lg:col-span-6">
                <h4 className="text-sm font-bold text-[#111827] mb-3">
                  Technical Specifications
                </h4>
                <dl className="rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden bg-white">
                  {enriched.technicalSpecs.map((spec, idx) => (
                    <div
                      key={spec.label}
                      className={`grid grid-cols-12 gap-3 px-4 py-2.5 text-xs ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-[#FAFAFA]'
                      }`}
                    >
                      <dt className="col-span-5 sm:col-span-4 font-medium text-slate-500 leading-snug">
                        {spec.label}
                      </dt>
                      <dd className="col-span-7 sm:col-span-8 font-semibold text-[#111827] leading-snug">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Dedicated Furniture Material & Craftsmanship Research Block */}
            {enriched.furnitureMaterialCraft && (
              <div className="pt-5 border-t border-slate-200 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#DC3226]" />
                    <h4 className="text-sm font-bold text-[#111827]">
                      Furniture Material, Craftsmanship &amp; Care Guide
                    </h4>
                  </div>
                  <span className="text-xs text-slate-500">
                    Seasoned wood · High-density foam · Steam-sanitized finish
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500">
                      Frame &amp; Structure
                    </div>
                    <p className="text-xs font-medium text-[#111827] leading-relaxed">
                      {enriched.furnitureMaterialCraft.frameStructure}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500">
                      Upholstery &amp; Surface
                    </div>
                    <p className="text-xs font-medium text-[#111827] leading-relaxed">
                      {enriched.furnitureMaterialCraft.upholsteryMaterial}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500">
                      Cushioning &amp; Support
                    </div>
                    <p className="text-xs font-medium text-[#111827] leading-relaxed">
                      {enriched.furnitureMaterialCraft.cushioningAndSupport}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500">
                      Finish &amp; Treatment
                    </div>
                    <p className="text-xs font-medium text-[#111827] leading-relaxed">
                      {enriched.furnitureMaterialCraft.finishAndTreatment}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500">
                      Load Rating &amp; Care
                    </div>
                    <p className="text-xs font-medium text-[#111827] leading-relaxed">
                      {enriched.furnitureMaterialCraft.loadAndCare}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 4. CANCELLATION & RETURN POLICY SECTION (Expandable Accordion + Full T&C Modal) */}
          <section
            className="p-4 sm:p-6 pb-20 sm:pb-8 bg-[#FAFAFA]"
            aria-labelledby="policy-section-heading"
          >
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <RefreshCw className="w-5 h-5 text-[#DC3226] shrink-0" />
                  <div>
                    <h3
                      id="policy-section-heading"
                      className="text-base sm:text-lg font-bold text-[#111827] tracking-tight"
                    >
                      Cancellation &amp; Return Policy
                    </h3>
                    <p className="text-xs text-slate-500">
                      Transparent pre-delivery cancellation, doorstep rejection rights, and deposit
                      refund timelines.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTermsModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC3226] hover:text-[#B82218] hover:underline self-start sm:self-center shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Read Full Terms &amp; Conditions</span>
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden bg-white">
                {policies.map((policy) => {
                  const isOpen = openPolicyId === policy.id;
                  return (
                    <div key={policy.id} className="bg-white">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenPolicyId(isOpen ? '' : policy.id)}
                        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                      >
                        <div>
                          <div className="text-xs sm:text-[13px] font-bold text-[#111827]">
                            {policy.title}
                          </div>
                          <div className="text-[11.5px] text-slate-500 mt-0.5">
                            {policy.summary}
                          </div>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-4 pt-2 bg-[#FAFAFA] border-t border-slate-100">
                          <ul className="space-y-2">
                            {policy.details.map((line, i) => (
                              <li
                                key={i}
                                className="text-xs text-slate-600 leading-relaxed flex items-start gap-2"
                              >
                                <Check className="w-3.5 h-3.5 text-[#DC3226] shrink-0 mt-0.5" />
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11.5px] text-slate-500">
                <span>
                  {depositOffer.isNoDeposit ? (
                    <>
                      <strong className="text-[#047857]">No Deposit Discount active:</strong> ₹0
                      upfront security deposit
                      {depositOffer.hasDepositDiscount
                        ? ` (normally ₹${depositOffer.originalDeposit.toLocaleString('en-IN')}).`
                        : '.'}
                    </>
                  ) : (
                    <>
                      Refundable deposit of{' '}
                      <strong className="text-[#111827] font-mono tabular-nums">
                        ₹{product.securityDeposit.toLocaleString('en-IN')}
                      </strong>{' '}
                      is returned within 5–7 business days post pickup inspection.
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setIsTermsModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-[#DC3226] hover:text-[#DC3226] text-xs font-semibold text-slate-700 transition-colors"
                >
                  View Full Rental Agreement T&amp;C
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* FULL TERMS & CONDITIONS OVERLAY MODAL */}
      {isTermsModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsTermsModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Rentmojo Full Terms and Conditions"
            className="w-full max-w-2xl max-h-[85vh] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#FAFAFA]">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#DC3226]" />
                <h3 className="text-sm sm:text-base font-bold text-[#111827]">
                  Rentmojo Rental Terms &amp; Conditions
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTermsModalOpen(false)}
                aria-label="Close terms and conditions"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="p-3.5 rounded-xl bg-[#FFF5F5] border border-[#FADCD9] text-xs text-slate-700 leading-relaxed">
                Applies to <strong>{product.name}</strong> ({selectedTenure}-Month Plan · ₹
                {selectedRent.toLocaleString('en-IN')}/mo ·{' '}
                {depositOffer.isNoDeposit
                  ? 'No Security Deposit (₹0)'
                  : `Refundable Deposit ₹${product.securityDeposit.toLocaleString('en-IN')}`}
                ).
              </div>

              {FULL_TERMS_SECTIONS.map((sec) => (
                <div key={sec.heading} className="space-y-1.5">
                  <h4 className="text-xs sm:text-[13px] font-bold text-[#111827]">
                    {sec.heading}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-[#FAFAFA] flex justify-end">
              <button
                type="button"
                onClick={() => setIsTermsModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#DC3226] hover:bg-[#B82218] text-white text-xs font-bold transition-colors"
              >
                Got It, Close Terms
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
