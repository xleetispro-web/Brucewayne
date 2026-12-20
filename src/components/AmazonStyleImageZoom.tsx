import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ProductGallerySlide,
  ZoomViewportState,
  clampLightboxPan,
  computeZoomViewport,
  getNextLightboxZoom,
} from '../utils/productGalleryHelpers';
import { ProductImage } from './ProductImage';

interface AmazonStyleImageZoomProps {
  productName: string;
  brand: string;
  slides: ProductGallerySlide[];
  initialIndex?: number;
  onZoomPreviewChange?: (preview: {
    active: boolean;
    imageUrl: string;
    label: string;
    viewport: ZoomViewportState;
  } | null) => void;
}

const HOVER_ZOOM_FACTOR = 2.6;

export const AmazonStyleImageZoom: React.FC<AmazonStyleImageZoomProps> = ({
  productName,
  brand,
  slides,
  initialIndex = 0,
  onZoomPreviewChange,
}) => {
  const safeInitial = initialIndex >= 0 && initialIndex < slides.length ? initialIndex : 0;
  const [activeIdx, setActiveIdx] = useState(safeInitial);
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [zoomViewport, setZoomViewport] = useState<ZoomViewportState>({
    bgXPercent: 50,
    bgYPercent: 50,
    lensLeftPercent: 30,
    lensTopPercent: 30,
    lensWidthPercent: 38.46,
    lensHeightPercent: 38.46,
  });

  // Fullscreen Click/Tap Lightbox State
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeSlide = slides[activeIdx] || slides[0];

  useEffect(() => {
    setActiveIdx(safeInitial);
  }, [safeInitial, slides.length]);

  useEffect(() => {
    if (!isHoverZooming) {
      onZoomPreviewChange?.(null);
      return;
    }
    onZoomPreviewChange?.({
      active: true,
      imageUrl: activeSlide.url,
      label: activeSlide.label,
      viewport: zoomViewport,
    });
  }, [isHoverZooming, activeSlide.url, activeSlide.label, zoomViewport, onZoomPreviewChange]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
        setLightboxZoom(1);
        setPan({ x: 0, y: 0 });
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => (prev + 1) % slides.length);
        setLightboxZoom(1);
        setPan({ x: 0, y: 0 });
      } else if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
        setLightboxZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, slides.length]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nextViewport = computeZoomViewport(e.clientX, e.clientY, rect, HOVER_ZOOM_FACTOR);
    setZoomViewport(nextViewport);
    if (!isHoverZooming) {
      setIsHoverZooming(true);
    }
  };

  const handleStageMouseLeave = () => {
    setIsHoverZooming(false);
    onZoomPreviewChange?.(null);
  };

  const openLightboxAtZoom = (initialZoomLevel = 2) => {
    setIsHoverZooming(false);
    onZoomPreviewChange?.(null);
    setLightboxZoom(initialZoomLevel);
    setPan({ x: 0, y: 0 });
    setIsLightboxOpen(true);
  };

  const handleStepSlide = (delta: number) => {
    setActiveIdx((prev) => (prev + delta + slides.length) % slides.length);
    setLightboxZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleLightboxZoomIn = () => {
    setLightboxZoom((z) => {
      const next = Math.min(3, Number((z + 0.5).toFixed(1)));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleLightboxZoomOut = () => {
    setLightboxZoom((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(1)));
      if (next <= 1) setPan({ x: 0, y: 0 });
      else setPan((p) => clampLightboxPan(p.x, p.y, next));
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lightboxZoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current || lightboxZoom <= 1) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    setPan(
      clampLightboxPan(dragOriginRef.current.panX + dx, dragOriginRef.current.panY + dy, lightboxZoom)
    );
  };

  const handlePointerUp = () => {
    dragOriginRef.current = null;
  };

  return (
    <div className="space-y-3" data-testid="amazon-zoom-gallery">
      {/* Main Interactive Zoom Stage */}
      <div className="relative group">
        <div
          ref={stageRef}
          onMouseEnter={handleStageMouseMove}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          onClick={() => openLightboxAtZoom(2)}
          role="button"
          tabIndex={0}
          aria-label={`Zoom ${productName} — ${activeSlide.label}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openLightboxAtZoom(2);
            }
          }}
          className="relative w-full aspect-[4/3] bg-gradient-to-b from-[#FAFAFB] to-[#F3F4F6] rounded-2xl border border-[#E6E8EC] p-0 shadow-[0_10px_28px_rgba(15,23,42,0.06)] flex items-center justify-center overflow-hidden cursor-zoom-in select-none transition-all duration-300 hover:border-slate-300 hover:shadow-[0_14px_34px_rgba(15,23,42,0.09)]"
        >
          <ProductImage
            src={activeSlide.url}
            alt={`${productName} - ${activeSlide.label} (${activeIdx + 1} of ${slides.length})`}
            brand={brand}
            className="w-full h-full object-contain mix-blend-multiply scale-[1.06] transition-transform duration-300 group-hover:scale-[1.11] pointer-events-none"
          />

          {/* Amazon.in-Style Translucent Hover Lens Box (Desktop Only) */}
          {isHoverZooming && (
            <div
              data-testid="amazon-zoom-lens"
              aria-hidden="true"
              className="hidden md:block absolute pointer-events-none rounded-md border-2 border-[#DC3226]/75 bg-[#DC3226]/10 shadow-xs"
              style={{
                left: `${zoomViewport.lensLeftPercent}%`,
                top: `${zoomViewport.lensTopPercent}%`,
                width: `${zoomViewport.lensWidthPercent}%`,
                height: `${zoomViewport.lensHeightPercent}%`,
              }}
            />
          )}

          {/* Top-Left Photo Index & Angle Label */}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 border border-slate-200/90 text-[11px] font-semibold text-slate-700 shadow-2xs pointer-events-none">
            {activeIdx + 1}/{slides.length} · {activeSlide.label}
          </div>

          {/* Bottom-Right Explicit Fullscreen Zoom Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openLightboxAtZoom(2);
            }}
            aria-label="Open full-screen photo zoom"
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/85 hover:bg-[#DC3226] text-white text-[11px] font-semibold shadow-sm transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Zoom</span>
          </button>
        </div>

        {/* Previous / Next Quick Arrows on Stage */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleStepSlide(-1);
              }}
              aria-label="Previous product photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:border-[#DC3226] hover:text-[#DC3226] shadow-xs flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleStepSlide(1);
              }}
              aria-label="Next product photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:border-[#DC3226] hover:text-[#DC3226] shadow-xs flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Subtle Amazon.in Interaction Hint */}
      <div className="flex items-center justify-between gap-3 text-[11.5px] text-slate-500 px-0.5">
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Maximize2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="hidden md:inline truncate">
            Hover to zoom · Click for full screen
          </span>
          <span className="md:hidden truncate">Tap photo to zoom up to 3x</span>
        </span>
        <span className="font-medium text-slate-600 shrink-0 whitespace-nowrap">
          {slides.length} HD Photos
        </span>
      </div>

      {/* Side-by-Side 3-Column Equal Height Gallery Row */}
      <div
        data-testid="pdp-studio-gallery-row"
        className="grid grid-cols-3 gap-6"
        role="tablist"
        aria-label="Product photo gallery thumbnails"
      >
        {slides.map((slide, idx) => {
          const isSelected = activeIdx === idx;
          return (
            <button
              key={`${slide.url}-${idx}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={`View photo ${idx + 1}: ${slide.label}`}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className={`group/thumb relative w-full aspect-square rounded-2xl bg-gradient-to-b from-[#FAFAFB] to-[#F3F4F6] p-0 overflow-hidden border transition-all duration-300 shadow-[0_6px_18px_rgba(15,23,42,0.06)] hover:shadow-[0_12px_26px_rgba(15,23,42,0.10)] flex items-center justify-center ${
                isSelected
                  ? 'border-[#DC3226] ring-2 ring-[#DC3226]/20'
                  : 'border-[#E6E8EC] hover:border-[#DC3226]/45'
              }`}
            >
              <ProductImage
                src={slide.url}
                alt={`${productName} studio view ${idx + 1}: ${slide.label}`}
                brand={brand}
                className="w-full h-full object-cover mix-blend-multiply transition-transform duration-300 group-hover/thumb:scale-105"
              />
            </button>
          );
        })}
      </div>

      {/* FULLSCREEN INTERACTIVE ZOOM LIGHTBOX (Desktop + Mobile) */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${productName}`}
          className="fixed inset-0 z-[80] bg-slate-950/92 backdrop-blur-xs flex flex-col"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsLightboxOpen(false);
              setLightboxZoom(1);
              setPan({ x: 0, y: 0 });
            }
          }}
        >
          {/* Top Lightbox Controls */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 bg-slate-950/95 flex flex-wrap items-center justify-between gap-3 text-white shrink-0">
            <div className="min-w-0">
              <div className="text-sm font-bold truncate max-w-[240px] sm:max-w-md">
                {productName}
              </div>
              <div className="text-xs text-slate-400">
                Photo {activeIdx + 1} of {slides.length} · {activeSlide.label} ·{' '}
                {lightboxZoom > 1 ? 'Drag photo to pan around' : 'Click photo or + to zoom in'}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLightboxZoomOut}
                disabled={lightboxZoom <= 1}
                aria-label="Zoom out"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = getNextLightboxZoom(lightboxZoom);
                  setLightboxZoom(next);
                  if (next <= 1) setPan({ x: 0, y: 0 });
                }}
                aria-label="Toggle zoom magnification"
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-mono font-bold tabular-nums min-w-[54px] transition-colors"
              >
                {lightboxZoom.toFixed(1)}x
              </button>
              <button
                type="button"
                onClick={handleLightboxZoomIn}
                disabled={lightboxZoom >= 3}
                aria-label="Zoom in"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="Reset zoom"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLightboxOpen(false);
                  setLightboxZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="Close zoom lightbox"
                className="ml-1 p-2 rounded-lg bg-[#DC3226] hover:bg-[#B82218] text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Zoomable Canvas */}
          <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
            <button
              type="button"
              onClick={() => handleStepSlide(-1)}
              aria-label="Previous photo in zoom viewer"
              className="absolute left-3 sm:left-6 z-10 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={() => {
                if (lightboxZoom === 1) {
                  setLightboxZoom(2);
                }
              }}
              className={`w-full max-w-4xl h-[62vh] sm:h-[68vh] bg-white rounded-2xl overflow-hidden flex items-center justify-center p-4 sm:p-6 shadow-2xl touch-none select-none ${
                lightboxZoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
              }`}
            >
              <div
                className="w-full h-full flex items-center justify-center transition-transform duration-150 ease-out"
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${lightboxZoom})`,
                }}
              >
                <ProductImage
                  src={activeSlide.url}
                  alt={`${productName} zoomed photo ${activeIdx + 1}`}
                  brand={brand}
                  className="max-w-full max-h-full object-contain pointer-events-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleStepSlide(1)}
              aria-label="Next photo in zoom viewer"
              className="absolute right-3 sm:right-6 z-10 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Thumbnail Strip inside Lightbox */}
          <div className="px-4 py-3.5 border-t border-white/10 bg-slate-950/95 flex items-center justify-center gap-2.5 overflow-x-auto shrink-0">
            {slides.map((slide, idx) => (
              <button
                key={`lb-${slide.url}-${idx}`}
                type="button"
                aria-label={`Select photo ${idx + 1}: ${slide.label}`}
                onClick={() => {
                  setActiveIdx(idx);
                  setLightboxZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className={`w-18 h-14 rounded-lg bg-white p-1 border-2 overflow-hidden shrink-0 transition-all ${
                  activeIdx === idx
                    ? 'border-[#DC3226] scale-105 shadow-md'
                    : 'border-white/25 opacity-70 hover:opacity-100'
                }`}
              >
                <ProductImage
                  src={slide.url}
                  alt={`${productName} lightbox thumbnail ${idx + 1}`}
                  brand={brand}
                  className="w-full h-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
