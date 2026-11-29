import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS } from '../data/initialData';
import {
  CATALOG_FILTER_TABS,
  DEFAULT_CHAT_LAUNCHER_POS,
  EXTRA_TOP_CATEGORY_TILES,
  HEADER_NAV_ITEMS,
  HERO_SPOTLIGHT_SLIDES,
  PRIMARY_TOP_CATEGORY_TILES,
  clampChatLauncherPosition,
  getSearchSuggestions,
  resolveTileProduct,
} from './storefrontHelpers';

describe('storefrontHelpers — RentoMojo layout, priority order & chat placement', () => {
  it('orders top categories strictly by user priority: Phones -> Laptops/Gadgets -> Appliances -> Furniture', () => {
    const groupOrder = PRIMARY_TOP_CATEGORY_TILES.map((t) => t.priorityGroup);
    const rank: Record<string, number> = {
      phones: 1,
      gadgets: 2,
      appliances: 3,
      furniture: 4,
      packages: 5,
    };

    for (let i = 1; i < groupOrder.length; i += 1) {
      assert.ok(
        rank[groupOrder[i]] >= rank[groupOrder[i - 1]],
        `Expected ${groupOrder[i]} to appear at or after ${groupOrder[i - 1]}`
      );
    }

    assert.equal(PRIMARY_TOP_CATEGORY_TILES[0].category, 'mobiles');
    assert.equal(HEADER_NAV_ITEMS[0].id, 'mobiles');
    assert.equal(HEADER_NAV_ITEMS[3].id, 'appliances');
    assert.equal(HEADER_NAV_ITEMS[4].id, 'furniture');

    const tabOrder = CATALOG_FILTER_TABS.map((t) => t.id);
    assert.deepEqual(tabOrder, [
      'all',
      'mobiles',
      'laptops',
      'gadgets',
      'appliances',
      'furniture',
      'packages',
    ]);
  });

  it('resolves a real stocked product image for every primary, extra, and hero tile', () => {
    for (const tile of [...PRIMARY_TOP_CATEGORY_TILES, ...EXTRA_TOP_CATEGORY_TILES]) {
      const resolved = resolveTileProduct(INITIAL_PRODUCTS, tile);
      assert.ok(resolved, `Missing product for tile ${tile.id}`);
      assert.ok(resolved.imageUrl.length > 0, `Empty imageUrl for tile ${tile.id}`);
    }

    for (const slide of HERO_SPOTLIGHT_SLIDES) {
      const found = INITIAL_PRODUCTS.find((p) => p.id === slide.featuredProductId);
      assert.ok(found, `Missing product for hero slide ${slide.id}`);
    }
  });

  it('returns relevant live product search suggestions ranked accurately', () => {
    const iphoneResults = getSearchSuggestions(INITIAL_PRODUCTS, 'iPhone 18');
    assert.ok(iphoneResults.length > 0);
    assert.ok(iphoneResults[0].name.toLowerCase().includes('iphone 18'));

    const acResults = getSearchSuggestions(INITIAL_PRODUCTS, 'Voltas AC');
    assert.ok(acResults.length > 0);
    assert.equal(acResults[0].category, 'appliances');

    const empty = getSearchSuggestions(INITIAL_PRODUCTS, '   ');
    assert.equal(empty.length, 0);
  });

  it('defaults Laxmi Live Chat launcher to bottom-left corner and clamps safely within mobile and desktop viewports', () => {
    assert.equal(DEFAULT_CHAT_LAUNCHER_POS.left, 16);
    assert.equal(DEFAULT_CHAT_LAUNCHER_POS.bottom, 20);

    const mobileClamped = clampChatLauncherPosition(
      { left: 500, bottom: 900 },
      390,
      844,
      200,
      52
    );
    assert.equal(mobileClamped.left, 182);
    assert.equal(mobileClamped.bottom, 724);

    const negativeClamped = clampChatLauncherPosition(
      { left: -40, bottom: -20 },
      1440,
      900,
      210,
      52
    );
    assert.equal(negativeClamped.left, 8);
    assert.equal(negativeClamped.bottom, 12);
  });
});
