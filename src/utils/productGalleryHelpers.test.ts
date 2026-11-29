import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_PRODUCT_GALLERY_PHOTOS,
  clampLightboxPan,
  computeZoomViewport,
  ensureMinimumProductGallery,
  getNextLightboxZoom,
} from './productGalleryHelpers';
import { INITIAL_PRODUCTS } from '../data/initialData';

test('ensureMinimumProductGallery guarantees at least 3 distinct photos for minimal SKU', () => {
  const slides = ensureMinimumProductGallery({
    imageUrl: '/assets/catalog/nordic-sofa.jpg',
    galleryImages: ['/assets/catalog/nordic-sofa.jpg'],
    category: 'furniture',
    subCategory: 'Sofas',
  });

  assert.equal(slides.length, 3);
  assert.equal(slides[0].url, '/assets/catalog/nordic-sofa.jpg');
  assert.equal(slides[0].isPrimary, true);
  assert.equal(new Set(slides.map((s) => s.url)).size, 3);
});

test('every product in INITIAL_PRODUCTS has at least 3 distinct photos via ensureMinimumProductGallery', () => {
  assert.ok(INITIAL_PRODUCTS.length >= 40, 'Expected full catalog');
  for (const product of INITIAL_PRODUCTS) {
    const slides = ensureMinimumProductGallery(product);
    assert.ok(
      slides.length >= MIN_PRODUCT_GALLERY_PHOTOS,
      `${product.id} expected >= ${MIN_PRODUCT_GALLERY_PHOTOS} photos, got ${slides.length}`
    );
    const uniqueCount = new Set(slides.map((s) => s.url)).size;
    assert.equal(
      uniqueCount,
      slides.length,
      `${product.id} has duplicate gallery image URLs`
    );
  }
});

test('computeZoomViewport clamps lens inside bounds at edges and maps corners to 0% and 100%', () => {
  const rect = { left: 100, top: 50, width: 400, height: 300 };

  const topLeft = computeZoomViewport(100, 50, rect, 2.5);
  assert.equal(topLeft.bgXPercent, 0);
  assert.equal(topLeft.bgYPercent, 0);
  assert.equal(topLeft.lensLeftPercent, 0);
  assert.equal(topLeft.lensTopPercent, 0);

  const bottomRight = computeZoomViewport(500, 350, rect, 2.5);
  assert.equal(bottomRight.bgXPercent, 100);
  assert.equal(bottomRight.bgYPercent, 100);
  assert.ok(bottomRight.lensLeftPercent + bottomRight.lensWidthPercent <= 100.05);
  assert.ok(bottomRight.lensTopPercent + bottomRight.lensHeightPercent <= 100.05);

  const center = computeZoomViewport(300, 200, rect, 2.5);
  assert.equal(center.bgXPercent, 50);
  assert.equal(center.bgYPercent, 50);
});

test('lightbox zoom cycling and pan clamping work predictably', () => {
  assert.equal(getNextLightboxZoom(1), 2);
  assert.equal(getNextLightboxZoom(2), 3);
  assert.equal(getNextLightboxZoom(3), 1);

  assert.deepEqual(clampLightboxPan(100, -100, 1), { x: 0, y: 0 });
  assert.deepEqual(clampLightboxPan(500, -500, 2, 180), { x: 180, y: -180 });
  assert.deepEqual(clampLightboxPan(120, -90, 3, 180), { x: 120, y: -90 });
});
