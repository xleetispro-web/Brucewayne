import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import {
  ProductCategory,
  RentalProduct,
  TenureMonths,
  getRentByTenure,
} from '../data/initialData';
import { ProductImage } from './ProductImage';
import {
  EXTRA_TOP_CATEGORY_TILES,
  HERO_SPOTLIGHT_SLIDES,
  PRIMARY_TOP_CATEGORY_TILES,
  TopCategoryTileConfig,
  resolveTileProduct,
} from '../utils/storefrontHelpers';

interface StorefrontHeroAndCategoriesProps {
  products: RentalProduct[];
  selectedCategory: ProductCategory | 'all';
  selectedSubCategory: string;
  selectedTenure: TenureMonths;
  onSelectCategoryTile: (tile: {
    category: ProductCategory | 'all';
    subCategory?: string;
    searchQuery?: string;
  }) => void;
}

export const StorefrontHeroAndCategories: React.FC<StorefrontHeroAndCategoriesProps> = ({
  products,
  selectedCategory,
  selectedSubCategory,
  selectedTenure,
  onSelectCategoryTile,
}) => {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showMoreCategories, setShowMoreCategories] = useState(false);

  const totalSlides = HERO_SPOTLIGHT_SLIDES.length;
  const activeSlide = HERO_SPOTLIGHT_SLIDES[activeSlideIdx % totalSlides];
  const slideProduct =
    products.find((p) => p.id === activeSlide.featuredProductId) ||
    products.find((p) => p.category === activeSlide.category) ||
    products[0];

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % totalSlides);
    }, 5200);
    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  const displayedTiles: readonly TopCategoryTileConfig[] = showMoreCategories
    ? [...PRIMARY_TOP_CATEGORY_TILES, ...EXTRA_TOP_CATEGORY_TILES]
    : PRIMARY_TOP_CATEGORY_TILES;

  const slideMonthlyPrice = slideProduct
    ? getRentByTenure(slideProduct, selectedTenure)
    : 0;

  return (
    <section className="bg-white border-b border-[#EFEFEF]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-9 sm:pb-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
          {/* LEFT COLUMN: Signature RentoMojo Red Offset Backdrop + Rounded Featured Hero Card */}
          <div className="lg:col-span-4 pt-3 pl-3 sm:pt-4 sm:pl-4">
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="relative"
            >
              {/* Signature RentoMojo Red Offset Accent Card peeking top-left */}
              <div
                aria-hidden="true"
                className="absolute -top-3.5 -left-3.5 sm:-top-4 sm:-left-4 w-[62%] h-[68%] rounded-[24px] sm:rounded-[28px] bg-[#DC3226] pointer-events-none"
              />

              {/* Main Rounded Showcase Card */}
              <div
                onClick={() =>
                  onSelectCategoryTile({
                    category: activeSlide.category,
                    subCategory: activeSlide.subCategory,
                  })
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCategoryTile({
                      category: activeSlide.category,
                      subCategory: activeSlide.subCategory,
                    });
                  }
                }}
                className="relative z-10 rounded-[22px] sm:rounded-[26px] overflow-hidden bg-white border border-[#E6E8EC] shadow-[0_14px_34px_rgba(15,23,42,0.09)] h-[280px] sm:h-[340px] lg:h-[400px] flex flex-col justify-between cursor-pointer group select-none"
              >
                {/* Top subtle starting rent tag + slide controls */}
                <div className="relative z-20 flex items-center justify-between px-4 pt-4">
                  <span className="text-[11px] font-semibold tracking-wide text-[#475467] bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-[#E4E7EC]">
                    Starts ₹{slideMonthlyPrice.toLocaleString('en-IN')}/mo
                  </span>
                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides)
                      }
                      aria-label="Previous featured category"
                      className="w-7 h-7 rounded-full bg-white/90 hover:bg-[#DC3226] text-[#344054] hover:text-white border border-[#E4E7EC] flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSlideIdx((prev) => (prev + 1) % totalSlides)}
                      aria-label="Next featured category"
                      className="w-7 h-7 rounded-full bg-white/90 hover:bg-[#DC3226] text-[#344054] hover:text-white border border-[#E4E7EC] flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Centered Clean Product Visual */}
                <div className="flex-1 flex items-center justify-center px-6 py-2 overflow-hidden">
                  {slideProduct && (
                    <ProductImage
                      src={slideProduct.imageUrl}
                      alt={slideProduct.name}
                      brand={slideProduct.brand}
                      className="w-full h-full max-h-[160px] sm:max-h-[210px] lg:max-h-[245px] object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_12px_20px_rgba(15,23,42,0.12)]"
                    />
                  )}
                </div>

                {/* Bottom-Left Signature RentoMojo Frosted Dark CTA Box + Dots */}
                <div className="relative z-20 px-4 pb-4 flex items-end justify-between gap-2">
                  <div className="px-4 py-2.5 rounded-2xl bg-[#1F242D]/88 backdrop-blur-md border border-white/15 text-white shadow-lg group-hover:bg-[#1F242D] transition-colors">
                    <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F0C8B8]">
                      {activeSlide.eyebrow}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[15px] sm:text-base font-bold tracking-tight text-white">
                        {activeSlide.title}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#F0C8B8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>

                  {/* Minimalist slide indicators */}
                  <div
                    className="flex items-center gap-1.5 pb-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {HERO_SPOTLIGHT_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlideIdx(idx)}
                        aria-label={`Show ${s.title}`}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activeSlideIdx % totalSlides
                            ? 'w-5 bg-[#DC3226]'
                            : 'w-1.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Exact RentoMojo "Explore our Top Categories" Clean White Grid */}
          <div className="lg:col-span-8 flex flex-col justify-between pt-1">
            {/* Heading with RentoMojo Red Accent Rule */}
            <div className="flex items-center gap-3 mb-5">
              <h1 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#222222] leading-tight">
                Explore <span className="text-[#DC3226]">our Top Categories</span>
              </h1>
              <span
                aria-hidden="true"
                className="hidden sm:inline-block w-11 h-[2.5px] bg-[#DC3226] rounded-full shrink-0"
              />
            </div>

            {/* Category Cards Grid: 2 cols on mobile, 3 on tablet, 5 on desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
              {displayedTiles.map((tile) => {
                const tileProduct = resolveTileProduct(products, tile);
                const isSelected =
                  selectedCategory === tile.category &&
                  (!tile.subCategory ||
                    selectedSubCategory.toLowerCase() === tile.subCategory.toLowerCase());

                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() =>
                      onSelectCategoryTile({
                        category: tile.category,
                        subCategory: tile.subCategory,
                        searchQuery: tile.searchQuery,
                      })
                    }
                    className={`group bg-white rounded-2xl border px-3 py-3.5 sm:py-4 flex flex-col items-center justify-between gap-2.5 text-center transition-all duration-150 min-h-[124px] sm:min-h-[136px] ${
                      isSelected
                        ? 'border-[#DC3226] ring-1 ring-[#DC3226]/20 shadow-[0_6px_18px_rgba(220,50,38,0.10)]'
                        : 'border-[#EAECEF] hover:border-[#DC3226]/45 hover:shadow-[0_8px_20px_rgba(15,23,42,0.06)] hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="w-full h-[64px] sm:h-[74px] flex items-center justify-center overflow-hidden">
                      {tileProduct && (
                        <ProductImage
                          src={tileProduct.imageUrl}
                          alt={tile.label}
                          brand={tileProduct.brand}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                        />
                      )}
                    </div>
                    <span
                      className={`text-[12.5px] sm:text-[13px] font-medium leading-tight line-clamp-1 transition-colors ${
                        isSelected
                          ? 'text-[#DC3226] font-semibold'
                          : 'text-[#313131] group-hover:text-[#DC3226]'
                      }`}
                    >
                      {tile.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* RentoMojo "View More categories ↓" Toggle Link */}
            <div className="mt-4 sm:mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowMoreCategories((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#222222] hover:text-[#DC3226] transition-colors py-1"
              >
                <span>
                  {showMoreCategories ? 'Show Fewer categories' : 'View More categories'}
                </span>
                {showMoreCategories ? (
                  <ChevronUp className="w-4 h-4 text-[#DC3226]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#DC3226]" />
                )}
              </button>

              <a
                href="#catalog-grid"
                className="text-[12.5px] font-medium text-[#667085] hover:text-[#DC3226] transition-colors"
              >
                Browse all {products.length} rentals →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
