import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, ShieldCheck, X } from 'lucide-react';
import {
  FAQ_CATEGORIES,
  FaqCategoryId,
  STOREFRONT_FAQS,
  filterFaqs,
} from '../utils/faqHelpers';

interface FaqSectionProps {
  onBrowseCatalog?: () => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ onBrowseCatalog }) => {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const visibleFaqs = useMemo(
    () => filterFaqs(STOREFRONT_FAQS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const handleToggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const handleCategoryChange = (catId: FaqCategoryId) => {
    setSelectedCategory(catId);
    setOpenFaqId(null);
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setOpenFaqId(null);
  };

  return (
    <section
      id="faq-section"
      aria-labelledby="faq-section-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2"
    >
      <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 sm:p-7 lg:p-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start">
          {/* Left Column: Section Heading, Trust Summary & Quick Search */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <h2
                id="faq-section-heading"
                className="text-xl sm:text-[26px] font-black text-[#313131] leading-tight tracking-tight text-balance"
              >
                Frequently Asked
                <br />
                Questions
              </h2>
              <div className="w-12 h-1 bg-[#DC3226] rounded-full mt-2.5" />
            </div>

            <p className="text-sm text-[#5F5F5F] leading-relaxed">
              Click any question to view clear answers on free relocation, product damage cover,
              refundable deposits, and 48-hour delivery.
            </p>

            {/* Quick Search Input */}
            <div className="relative">
              <label htmlFor="faq-search-input" className="sr-only">
                Search frequently asked questions
              </label>
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="faq-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search relocation, damage, deposit..."
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm bg-[#FAFAFA] border border-[#E2E2E2] rounded-xl text-[#313131] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#DC3226] focus:ring-2 focus:ring-[#DC3226]/10 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear FAQ search"
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quiet Trust Assurance Footnote */}
            <div className="pt-3.5 border-t border-[#F0F0F0] space-y-2">
              <div className="flex items-start gap-2.5 text-sm text-[#555555] leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#1DB2A6] shrink-0 mt-1" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-[#313131]">Mojo Secured Promise</strong> —
                  100% refundable deposit, free relocation &amp; doorstep maintenance on every
                  rental.
                </span>
              </div>
              {onBrowseCatalog && (
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="inline-flex items-center min-h-[44px] text-sm font-extrabold text-[#DC3226] hover:text-[#B82218] underline underline-offset-4 transition-colors"
                >
                  Explore all rentals →
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Compact Topic Tabs + Collapsed-by-Default Accordion */}
          <div className="lg:col-span-8 space-y-4">
            {/* Interactive Category Filter Controls */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
              role="tablist"
              aria-label="FAQ topics"
            >
              {FAQ_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-2 text-[13px] font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226] ${
                      isActive
                        ? 'bg-[#313131] text-white'
                        : 'bg-[#F5F5F5] text-[#555555] hover:bg-[#EBEBEB] hover:text-[#313131]'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            {/* Compact Hairline-Divided Accordion List (All collapsed until clicked) */}
            {visibleFaqs.length === 0 ? (
              <div className="py-8 px-4 text-center border-y border-[#ECECEC] space-y-3">
                <p className="text-base font-bold text-[#313131]">
                  No matching questions found for &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-sm text-[#717171]">
                  Try searching for relocation, damage, security deposit, or KYC, or view all topics.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[44px] px-5 py-2.5 text-sm font-bold text-white bg-[#DC3226] hover:bg-[#B82218] rounded-xl transition-colors"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#ECECEC] border-y border-[#ECECEC]">
                {visibleFaqs.map((item) => {
                  const isOpen = openFaqId === item.id;
                  const panelId = `faq-panel-${item.id}`;
                  const buttonId = `faq-trigger-${item.id}`;

                  return (
                    <div key={item.id}>
                      <h3 className="m-0">
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggleFaq(item.id)}
                          className="w-full min-h-[48px] py-3.5 flex items-center justify-between gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC3226] rounded-lg"
                        >
                          <span
                            className={`text-sm sm:text-[15px] font-bold leading-snug transition-colors ${
                              isOpen
                                ? 'text-[#DC3226]'
                                : 'text-[#313131] group-hover:text-[#DC3226]'
                            }`}
                          >
                            {item.question}
                          </span>
                          <span
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isOpen
                                ? 'bg-[#FFF5F5] text-[#DC3226]'
                                : 'bg-[#F5F5F5] text-[#555555] group-hover:bg-[#FFF5F5] group-hover:text-[#DC3226]'
                            }`}
                            aria-hidden="true"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </span>
                        </button>
                      </h3>

                      {isOpen && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          className="pb-4 pr-2 sm:pr-10"
                        >
                          <p className="text-sm text-[#555555] leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
