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

test('ensureMinimumProductGallery returns 3 distinct studio slides without duplicate URLs', () => {
  const slides = ensureMinimumProductGallery({
    imageUrl: 'https://m.media-amazon.com/images/I/img1._SL1500_.jpg',
    galleryImages: [
      'https://m.media-amazon.com/images/I/img1._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/img2._SL1500_.jpg',
      'https://m.media-amazon.com/images/I/img3._SL1500_.jpg',
    ],
    category: 'furniture',
    subCategory: 'Sofas',
  });

  assert.equal(slides.length, 3);
  assert.equal(slides[0].url, 'https://m.media-amazon.com/images/I/img1._SL1500_.jpg');
  assert.equal(slides[0].isPrimary, true);
  assert.equal(new Set(slides.map((s) => s.url)).size, 3);
});

test('every product in INITIAL_PRODUCTS has 3 distinct, non-duplicate product gallery URLs', () => {
  assert.ok(INITIAL_PRODUCTS.length >= 47, 'Expected full 47-product catalog');
  const seenGlobal = new Set<string>();
  for (const product of INITIAL_PRODUCTS) {
    const slides = ensureMinimumProductGallery(product);
    assert.equal(
      slides.length,
      MIN_PRODUCT_GALLERY_PHOTOS,
      `${product.id} expected ${MIN_PRODUCT_GALLERY_PHOTOS} photos, got ${slides.length}`
    );
    assert.equal(slides[0].url, product.imageUrl, `${product.id} primary slide should match imageUrl`);
    assert.equal(
      new Set(slides.map((s) => s.url)).size,
      MIN_PRODUCT_GALLERY_PHOTOS,
      `${product.id} had duplicate gallery URLs`
    );
    for (const slide of slides) {
      assert.ok(
        slide.url.startsWith('https://m.media-amazon.com/images/I/'),
        `${product.id} expected verified Amazon.in URL, got ${slide.url}`
      );
      assert.ok(!seenGlobal.has(slide.url), `${product.id} shares duplicate URL ${slide.url}`);
      seenGlobal.add(slide.url);
    }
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
