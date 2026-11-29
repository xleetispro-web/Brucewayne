import type { ProductCategory, RentalProduct } from '../data/initialData';

export const MIN_PRODUCT_GALLERY_PHOTOS = 3;

export interface ProductGallerySlide {
  url: string;
  label: string;
  isPrimary: boolean;
}

export interface ZoomRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ZoomViewportState {
  bgXPercent: number;
  bgYPercent: number;
  lensLeftPercent: number;
  lensTopPercent: number;
  lensWidthPercent: number;
  lensHeightPercent: number;
}

export const LIGHTBOX_ZOOM_LEVELS = [1, 2, 3] as const;

const SLIDE_LABELS = ['Front View', 'Detail & Angle', 'In-Room / Close-Up', 'Gallery View'];

export function getCategoryCompanionPhotos(
  category: ProductCategory,
  subCategory?: RentalProduct['subCategory']
): string[] {
  if (subCategory === 'Sofas') {
    return ['/assets/catalog/sofa-detail.jpg', '/assets/catalog/sofa-lifestyle.jpg'];
  }
  if (subCategory === 'Chairs') {
    return ['/assets/catalog/chair-detail.jpg', '/assets/catalog/chair-lifestyle.jpg'];
  }
  if (subCategory === 'Air Conditioners') {
    return ['/assets/catalog/ac-detail.jpg', '/assets/catalog/ac-lifestyle.jpg'];
  }
  if (subCategory === 'Smart TVs') {
    return ['/assets/catalog/tv-detail.jpg', '/assets/catalog/tv-lifestyle.jpg'];
  }
  if (subCategory === 'Air Purifiers') {
    return ['/assets/catalog/purifier-detail.jpg', '/assets/catalog/purifier-lifestyle.jpg'];
  }

  switch (category) {
    case 'furniture':
      return ['/assets/catalog/sofa-detail.jpg', '/assets/catalog/sofa-lifestyle.jpg'];
    case 'appliances':
      return ['/assets/catalog/ac-detail.jpg', '/assets/catalog/ac-lifestyle.jpg'];
    case 'laptops':
      return ['/assets/catalog/laptop-ports-detail.jpg', '/assets/catalog/gaming-laptop-angle.jpg'];
    case 'gadgets':
      return ['/assets/catalog/tablet-stylus-angle.jpg', '/assets/catalog/laptop-ports-detail.jpg'];
    case 'packages':
      return ['/assets/catalog/chair-workspace-angle.jpg', '/assets/catalog/laptop-ports-detail.jpg'];
    case 'mobiles':
    default:
      return ['/assets/catalog/tablet-stylus-angle.jpg', '/assets/catalog/laptop-ports-detail.jpg'];
  }
}

/**
 * Guarantees every product displays at least 3 distinct, zoomable photos
 * (even if an older Firestore document or admin-created SKU has fewer than 3).
 */
export function ensureMinimumProductGallery(
  product: Pick<RentalProduct, 'imageUrl' | 'galleryImages' | 'category' | 'subCategory'>
): ProductGallerySlide[] {
  const uniqueUrls: string[] = [];
  const pushUnique = (raw?: string) => {
    const cleaned = (raw || '').trim();
    if (!cleaned) return;
    if (!uniqueUrls.includes(cleaned)) {
      uniqueUrls.push(cleaned);
    }
  };

  pushUnique(product.imageUrl);
  if (Array.isArray(product.galleryImages)) {
    for (const img of product.galleryImages) {
      pushUnique(img);
    }
  }

  if (uniqueUrls.length < MIN_PRODUCT_GALLERY_PHOTOS) {
    const companions = getCategoryCompanionPhotos(product.category, product.subCategory);
    for (const comp of companions) {
      if (uniqueUrls.length >= MIN_PRODUCT_GALLERY_PHOTOS) break;
      // Normalize any fallback path
      const normalized =
        comp === '/assets/catalog/chair-workspace-angle.jpg'
          ? '/assets/catalog/chair-lifestyle.jpg'
          : comp;
      pushUnique(normalized);
    }
  }

  // Final safety net if primary image somehow matched one of the companions
  const universalExtras = [
    '/assets/catalog/sofa-detail.jpg',
    '/assets/catalog/laptop-ports-detail.jpg',
    '/assets/catalog/tv-detail.jpg',
  ];
  for (const extra of universalExtras) {
    if (uniqueUrls.length >= MIN_PRODUCT_GALLERY_PHOTOS) break;
    pushUnique(extra);
  }

  return uniqueUrls.map((url, idx) => ({
    url,
    label: SLIDE_LABELS[idx] || `View ${idx + 1}`,
    isPrimary: idx === 0,
  }));
}

/**
 * Computes Amazon.in-style lens position & background-position percentages
 * for smooth corner-to-corner hover zoom without lens overflow.
 */
export function computeZoomViewport(
  clientX: number,
  clientY: number,
  rect: ZoomRect,
  zoomFactor = 2.6
): ZoomViewportState {
  const safeWidth = Math.max(rect.width, 1);
  const safeHeight = Math.max(rect.height, 1);
  const safeZoom = Math.max(zoomFactor, 1.2);

  const lensWidthPercent = 100 / safeZoom;
  const lensHeightPercent = 100 / safeZoom;

  const rawXPercent = ((clientX - rect.left) / safeWidth) * 100;
  const rawYPercent = ((clientY - rect.top) / safeHeight) * 100;

  const halfW = lensWidthPercent / 2;
  const halfH = lensHeightPercent / 2;

  const clampedCenterX = Math.min(Math.max(rawXPercent, halfW), 100 - halfW);
  const clampedCenterY = Math.min(Math.max(rawYPercent, halfH), 100 - halfH);

  const lensLeftPercent = clampedCenterX - halfW;
  const lensTopPercent = clampedCenterY - halfH;

  const usableSpanX = Math.max(100 - lensWidthPercent, 0.001);
  const usableSpanY = Math.max(100 - lensHeightPercent, 0.001);

  const bgXPercent = Math.min(Math.max((lensLeftPercent / usableSpanX) * 100, 0), 100);
  const bgYPercent = Math.min(Math.max((lensTopPercent / usableSpanY) * 100, 0), 100);

  return {
    bgXPercent: Number(bgXPercent.toFixed(2)),
    bgYPercent: Number(bgYPercent.toFixed(2)),
    lensLeftPercent: Number(lensLeftPercent.toFixed(2)),
    lensTopPercent: Number(lensTopPercent.toFixed(2)),
    lensWidthPercent: Number(lensWidthPercent.toFixed(2)),
    lensHeightPercent: Number(lensHeightPercent.toFixed(2)),
  };
}

export function getNextLightboxZoom(currentZoom: number): number {
  const idx = LIGHTBOX_ZOOM_LEVELS.findIndex((z) => z === currentZoom);
  if (idx === -1 || idx === LIGHTBOX_ZOOM_LEVELS.length - 1) {
    return LIGHTBOX_ZOOM_LEVELS[0];
  }
  return LIGHTBOX_ZOOM_LEVELS[idx + 1];
}

export function clampLightboxPan(
  x: number,
  y: number,
  zoom: number,
  baseRange = 180
): { x: number; y: number } {
  if (zoom <= 1) return { x: 0, y: 0 };
  const maxOffset = Math.round(baseRange * (zoom - 1));
  return {
    x: Math.min(Math.max(x, -maxOffset), maxOffset),
    y: Math.min(Math.max(y, -maxOffset), maxOffset),
  };
}
