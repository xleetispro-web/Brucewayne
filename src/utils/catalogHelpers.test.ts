import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS } from '../data/initialData';
import {
  filterCatalogProducts,
  getCancellationAndReturnPolicies,
  getMojoSecuredForProduct,
  getSubCategoriesForCategory,
  FULL_TERMS_SECTIONS,
  MOJO_SECURED_LOGO_URL,
} from './catalogHelpers';

describe('Expanded Rentmojo Catalog Coverage & Integrity', () => {
  it('includes at least 4 Air Conditioners, 4 Smart TVs, and 4 Air Purifiers under Appliances', () => {
    const appliances = filterCatalogProducts(INITIAL_PRODUCTS, 'appliances', 'all', '');
    const acs = filterCatalogProducts(INITIAL_PRODUCTS, 'appliances', 'Air Conditioners', '');
    const tvs = filterCatalogProducts(INITIAL_PRODUCTS, 'appliances', 'Smart TVs', '');
    const purifiers = filterCatalogProducts(INITIAL_PRODUCTS, 'appliances', 'Air Purifiers', '');

    assert.ok(appliances.length >= 12, `Expected >= 12 appliances, got ${appliances.length}`);
    assert.ok(acs.length >= 4, `Expected >= 4 ACs, got ${acs.length}`);
    assert.ok(tvs.length >= 4, `Expected >= 4 Smart TVs, got ${tvs.length}`);
    assert.ok(purifiers.length >= 4, `Expected >= 4 Air Purifiers, got ${purifiers.length}`);

    assert.ok(
      acs.some((p) => p.name.includes('Voltas 2 Ton 3 Star Convertible Inverter Split AC')),
      'Reference Voltas 2 Ton 3 Star Convertible Inverter Split AC must be present'
    );
  });

  it('includes at least 6 distinct Chairs and 6 distinct Sofas under Furniture', () => {
    const chairs = filterCatalogProducts(INITIAL_PRODUCTS, 'furniture', 'Chairs', '');
    const sofas = filterCatalogProducts(INITIAL_PRODUCTS, 'furniture', 'Sofas', '');

    assert.ok(chairs.length >= 6, `Expected >= 6 chairs, got ${chairs.length}`);
    assert.ok(sofas.length >= 6, `Expected >= 6 sofas, got ${sofas.length}`);

    const uniqueChairIds = new Set(chairs.map((c) => c.id));
    const uniqueSofaIds = new Set(sofas.map((s) => s.id));
    assert.equal(uniqueChairIds.size, chairs.length);
    assert.equal(uniqueSofaIds.size, sofas.length);
  });

  it('maintains valid Firestore-compliant fields, progressive tenure pricing, and non-empty image URLs across all products', () => {
    for (const p of INITIAL_PRODUCTS) {
      assert.ok(p.id.length >= 2 && p.id.length <= 128, `Invalid ID: ${p.id}`);
      assert.ok(p.name.length >= 2 && p.name.length <= 140, `Invalid name length for ${p.id}`);
      assert.ok(p.imageUrl.length >= 5 && p.imageUrl.length <= 600, `Invalid imageUrl for ${p.id}`);
      assert.ok(
        p.rent3m >= p.rent6m && p.rent6m >= p.rent12m && p.rent12m >= p.rent24m && p.rent24m > 0,
        `Non-progressive rental pricing for ${p.id}`
      );
      if (p.category === 'mobiles') {
        assert.equal(p.securityDeposit, 0, `Expected 0 No Deposit on mobile ${p.id}`);
        assert.ok(
          (p.originalSecurityDeposit || 0) > 0,
          `Missing originalSecurityDeposit on mobile ${p.id}`
        );
      } else {
        assert.ok(p.securityDeposit > 0, `Missing deposit for ${p.id}`);
      }
    }
  });

  it('filters products accurately by subcategory and search query', () => {
    assert.deepEqual(getSubCategoriesForCategory('appliances'), [
      'Air Conditioners',
      'Smart TVs',
      'Air Purifiers',
    ]);
    assert.deepEqual(getSubCategoriesForCategory('furniture'), ['Sofas', 'Chairs']);
    assert.deepEqual(getSubCategoriesForCategory('all'), []);

    const dysonMatches = filterCatalogProducts(INITIAL_PRODUCTS, 'appliances', 'Air Purifiers', 'dyson');
    assert.equal(dysonMatches.length, 1);
    assert.equal(dysonMatches[0].brand, 'Dyson');

    const reclinerMatches = filterCatalogProducts(INITIAL_PRODUCTS, 'furniture', 'Sofas', 'recliner');
    assert.equal(reclinerMatches.length, 1);
    assert.ok(reclinerMatches[0].name.toLowerCase().includes('recliner'));
  });

  it('tailors Mojo Secured guarantees and policies accurately to each product category', () => {
    assert.equal(
      MOJO_SECURED_LOGO_URL,
      'https://www.rentomojo.com/dWeb/mojo-secure.htfu-USd.svg'
    );
    assert.ok(FULL_TERMS_SECTIONS.length >= 5);

    const laptop = INITIAL_PRODUCTS.find((p) => p.category === 'laptops');
    const ac = INITIAL_PRODUCTS.find((p) => p.id === 'prod_voltas_2ton_split_ac');
    const tv = INITIAL_PRODUCTS.find((p) => p.id === 'prod_samsung_43_4k_tv');
    const purifier = INITIAL_PRODUCTS.find((p) => p.id === 'prod_dyson_pure_cool_tp10');
    const sofa = INITIAL_PRODUCTS.find((p) => p.id === 'prod_casper_3seater_fabric_sofa');

    assert.ok(laptop && ac && tv && purifier && sofa);

    // Laptop must talk about hardware/OS/battery and NEVER about AC coils, HEPA filters, or upholstery
    const laptopMojo = getMojoSecuredForProduct(laptop);
    const laptopBlob = [laptopMojo.tagline, ...laptopMojo.benefits.map((b) => `${b.title} ${b.description}`)]
      .join(' ')
      .toLowerCase();
    assert.ok(laptopBlob.includes('cpu/gpu') || laptopBlob.includes('battery'));
    assert.ok(!laptopBlob.includes('coil') && !laptopBlob.includes('hepa') && !laptopBlob.includes('upholstery'));

    // Smart TV must talk about 4K panel/wall-mount and not AC coils
    const tvMojo = getMojoSecuredForProduct(tv);
    const tvBlob = tvMojo.benefits.map((b) => `${b.title} ${b.description}`).join(' ').toLowerCase();
    assert.ok(tvBlob.includes('panel') && tvBlob.includes('wall-bracket'));
    assert.ok(!tvBlob.includes('refrigerant') && !tvBlob.includes('hepa'));

    // Air Purifier must mention HEPA filter
    const purifierMojo = getMojoSecuredForProduct(purifier);
    assert.ok(
      purifierMojo.benefits.some((b) => b.description.toLowerCase().includes('hepa'))
    );

    // AC must mention compressor/coil
    const acMojo = getMojoSecuredForProduct(ac);
    assert.ok(
      acMojo.benefits.some((b) => b.description.toLowerCase().includes('compressor'))
    );

    // Sofa must mention upholstery/frame
    const sofaMojo = getMojoSecuredForProduct(sofa);
    assert.ok(
      sofaMojo.benefits.some((b) => b.description.toLowerCase().includes('upholstery'))
    );

    // Laptop cancellation/return policy should inspect laptop specs, not ACs
    const laptopPolicies = getCancellationAndReturnPolicies(laptop, 12);
    const laptopPolicyBlob = laptopPolicies.flatMap((p) => p.details).join(' ').toLowerCase();
    assert.ok(laptopPolicyBlob.includes('keyboard/trackpad'));
    assert.ok(!laptopPolicyBlob.includes('cooling performance'));
  });
});
