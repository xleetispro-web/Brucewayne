import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS, RentalProduct } from '../data/initialData';
import {
  getConditionLabelForCategory,
  getEnrichedProductProfile,
  getProductConditionProfile,
} from './productDetailsHelpers';

test('all 47 catalog products return rich features, technical specs, condition, and hassle-free return', () => {
  assert.equal(INITIAL_PRODUCTS.length, 47);

  for (const product of INITIAL_PRODUCTS) {
    const profile = getEnrichedProductProfile(product);

    assert.ok(
      profile.featureHighlights.length >= 4,
      `${product.id} should have at least 4 feature highlights`
    );
    assert.ok(
      profile.technicalSpecs.length >= 6,
      `${product.id} should have at least 6 technical spec rows`
    );
    assert.ok(
      profile.whatsIncluded.length >= 3,
      `${product.id} should list included items`
    );
    assert.ok(
      profile.condition.checkpoints.length === 4,
      `${product.id} should have 4 condition checkpoints`
    );
    assert.match(
      profile.hassleFreeReturn.title,
      /Hassle-Free Return/i,
      `${product.id} must include Hassle-Free Return guarantee`
    );
    assert.match(
      profile.hassleFreeReturn.description,
      /not (?:100% )?satisfied/i,
      `${product.id} return copy must mention if not satisfied`
    );
  }
});

test('all appliances strictly have Brand New condition', () => {
  const appliances = INITIAL_PRODUCTS.filter((p) => p.category === 'appliances');
  assert.ok(appliances.length >= 13, 'expected at least 13 appliances');

  for (const appliance of appliances) {
    const profile = getEnrichedProductProfile(appliance);
    assert.equal(profile.condition.isBrandNew, true, `${appliance.id} must be Brand New`);
    assert.equal(profile.condition.conditionTag, 'Brand New');
    assert.match(profile.condition.gradeTitle, /Brand New/i);
    assert.match(profile.condition.cardBadgeText, /Brand New/i);
    const hasConditionSpec = profile.technicalSpecs.some(
      (row) => row.label === 'Product Condition' && /Brand New/i.test(row.value)
    );
    assert.equal(hasConditionSpec, true, `${appliance.id} specs must state Brand New`);
  }
});

test('all mobiles, laptops, gadgets, and packages have Like New & Fully Tested condition', () => {
  const electronics = INITIAL_PRODUCTS.filter((p) =>
    ['mobiles', 'laptops', 'gadgets', 'packages'].includes(p.category)
  );
  assert.ok(electronics.length >= 22, 'expected 22 mobiles/laptops/gadgets/packages');

  for (const item of electronics) {
    const profile = getEnrichedProductProfile(item);
    assert.equal(profile.condition.isBrandNew, false, `${item.id} should be Like New`);
    assert.equal(profile.condition.conditionTag, 'Like New');
    assert.match(profile.condition.gradeTitle, /Like New/i);
    assert.match(
      `${profile.condition.gradeTitle} ${profile.condition.headline}`,
      /Tested/i,
      `${item.id} must mention Tested`
    );
  }
});

test('all furniture items include researched material & craftsmanship specifications', () => {
  const furniture = INITIAL_PRODUCTS.filter((p) => p.category === 'furniture');
  assert.equal(furniture.length, 12);

  for (const item of furniture) {
    const profile = getEnrichedProductProfile(item);
    assert.equal(profile.condition.conditionTag, 'Like New');
    assert.ok(
      profile.furnitureMaterialCraft,
      `${item.id} must include structured furnitureMaterialCraft details`
    );
    assert.ok(profile.furnitureMaterialCraft.frameStructure.length > 20);
    assert.ok(profile.furnitureMaterialCraft.upholsteryMaterial.length > 20);
    assert.ok(profile.furnitureMaterialCraft.cushioningAndSupport.length > 20);
    assert.ok(profile.furnitureMaterialCraft.finishAndTreatment.length > 20);
  }
});

test('custom admin-created products receive clean dynamic specs and proper condition', () => {
  const customPhone: RentalProduct = {
    id: 'custom_pixel_10_pro',
    name: 'Google Pixel 10 Pro (256GB, Obsidian)',
    category: 'mobiles',
    brand: 'Google',
    shortSpec: 'Tensor G5 · 6.3" LTPO OLED · Triple 50MP Pro Camera',
    description: 'Custom added flagship phone.',
    imageUrl: '/assets/catalog/phone.jpg',
    rent3m: 3499,
    rent6m: 2999,
    rent12m: 2499,
    rent24m: 1999,
    securityDeposit: 3999,
    stockCount: 5,
    featured: false,
    deliveryHours: 48,
  };

  const phoneProfile = getEnrichedProductProfile(customPhone);
  assert.equal(phoneProfile.condition.conditionTag, 'Like New');
  assert.ok(phoneProfile.featureHighlights.length >= 4);
  assert.ok(phoneProfile.technicalSpecs.length >= 5);

  const customFridge: RentalProduct = {
    ...customPhone,
    id: 'custom_samsung_fridge',
    name: 'Samsung 324L Double Door Convertible Refrigerator',
    category: 'appliances',
    subCategory: 'Refrigerators',
    brand: 'Samsung',
    shortSpec: '324L Frost-Free · Digital Inverter · 3 Star BEE',
  };
  const fridgeCondition = getProductConditionProfile(customFridge);
  assert.equal(fridgeCondition.isBrandNew, true);
  assert.equal(getConditionLabelForCategory('appliances'), 'Brand New');
  assert.equal(getConditionLabelForCategory('furniture'), 'Like New');
});
