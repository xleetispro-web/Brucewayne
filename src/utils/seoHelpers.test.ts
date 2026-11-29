import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_SEO_CONFIG,
  OG_IMAGE_PRESETS,
  buildHeadHtmlSnippet,
  buildJsonLdSchema,
  buildVisitorCsv,
  buildVisitorDocIdFromIp,
  computeSeoHealthReport,
  filterVisitorIpLogs,
  hasUnsavedSeoChanges,
  parseAndValidateJsonLd,
  parseDeviceAndBrowser,
  parseSameAsList,
  resolveActiveJsonLd,
  sanitizeSeoConfig,
  upsertVisitorIpRecord,
  validateSeoConfigInput,
} from './seoHelpers';

describe('SEO Metadata Validation, JSON-LD Studio & Health Score', () => {
  it('scores default SEO config as Excellent (>= 90)', () => {
    const report = computeSeoHealthReport(DEFAULT_SITE_SEO_CONFIG);
    assert.ok(report.score >= 90, `Expected score >= 90, got ${report.score}`);
    assert.equal(report.grade, 'Excellent');
    assert.equal(report.checks.length, 7);
    assert.ok(OG_IMAGE_PRESETS.length >= 4);
  });

  it('penalizes noindex, short title, and disabled JSON-LD', () => {
    const weak = sanitizeSeoConfig({
      siteTitle: 'Rent',
      metaDescription: 'Short desc only',
      ogImageUrl: '',
      canonicalUrl: '',
      robotsDirective: 'noindex, nofollow',
      jsonLdEnabled: false,
    });
    const report = computeSeoHealthReport(weak);
    assert.ok(report.score < 65, `Expected low score < 65, got ${report.score}`);
    assert.equal(report.grade, 'Needs Attention');
  });

  it('rejects invalid canonical URLs, short titles, and broken custom JSON-LD', () => {
    assert.ok(
      validateSeoConfigInput({ ...DEFAULT_SITE_SEO_CONFIG, siteTitle: 'Hi' }) !== null
    );
    assert.ok(
      validateSeoConfigInput({
        ...DEFAULT_SITE_SEO_CONFIG,
        canonicalUrl: 'ftp://bad-url.com',
      }) !== null
    );
    assert.ok(
      validateSeoConfigInput({
        ...DEFAULT_SITE_SEO_CONFIG,
        jsonLdEnabled: true,
        customJsonLdMode: true,
        customJsonLd: '{ broken json',
      }) !== null
    );
    assert.equal(validateSeoConfigInput(DEFAULT_SITE_SEO_CONFIG), null);
  });

  it('builds valid Schema.org JSON-LD graphs for all 3 presets (online_store, organization_website, local_business_faq)', () => {
    const storeSchema = buildJsonLdSchema(
      { ...DEFAULT_SITE_SEO_CONFIG, schemaPreset: 'online_store' },
      'https://rentmojo.in'
    );
    assert.equal(storeSchema['@context'], 'https://schema.org');
    assert.equal(storeSchema['@graph'].length, 2);
    assert.equal(storeSchema['@graph'][0]['@type'], 'OnlineStore');
    assert.equal(storeSchema['@graph'][1]['@type'], 'WebSite');

    const orgSchema = buildJsonLdSchema(
      { ...DEFAULT_SITE_SEO_CONFIG, schemaPreset: 'organization_website' },
      'https://rentmojo.in'
    );
    const orgNode = orgSchema['@graph'][0] as Record<string, unknown>;
    assert.equal(orgNode['@type'], 'Organization');
    assert.equal(orgNode.name, DEFAULT_SITE_SEO_CONFIG.organizationName);

    const faqSchema = buildJsonLdSchema(
      { ...DEFAULT_SITE_SEO_CONFIG, schemaPreset: 'local_business_faq' },
      'https://rentmojo.in'
    );
    assert.equal(faqSchema['@graph'].length, 3);
    assert.equal(faqSchema['@graph'][2]['@type'], 'FAQPage');
  });

  it('validates custom JSON-LD syntax, detects @type nodes, and resolves active JSON-LD', () => {
    const invalid = parseAndValidateJsonLd('{"name": "Missing context"}');
    assert.equal(invalid.valid, false);
    assert.ok(invalid.errors.some((e) => e.includes('@context')));

    const customJson = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: 'Rentmojo Flagship Store',
      url: 'https://rentmojo.in/',
    });
    const valid = parseAndValidateJsonLd(customJson);
    assert.equal(valid.valid, true);
    assert.deepEqual(valid.nodeTypes, ['Store']);

    const resolved = resolveActiveJsonLd({
      ...DEFAULT_SITE_SEO_CONFIG,
      customJsonLdMode: true,
      customJsonLd: customJson,
    });
    assert.equal(resolved.source, 'custom');
    assert.equal(resolved.validation.valid, true);
    assert.equal(resolved.object['@type'], 'Store');
  });

  it('builds complete HTML head snippet and detects unsaved SEO edits', () => {
    const html = buildHeadHtmlSnippet(DEFAULT_SITE_SEO_CONFIG, 'https://rentmojo.in');
    assert.ok(html.includes('<title>Rentmojo'));
    assert.ok(html.includes('property="og:image"'));
    assert.ok(html.includes('name="twitter:card"'));
    assert.ok(html.includes('<script type="application/ld+json">'));

    assert.deepEqual(
      parseSameAsList('https://instagram.com/a, https://x.com/b\nnot-a-url\nhttps://instagram.com/a'),
      ['https://instagram.com/a', 'https://x.com/b']
    );

    assert.equal(hasUnsavedSeoChanges(DEFAULT_SITE_SEO_CONFIG, DEFAULT_SITE_SEO_CONFIG), false);
    assert.equal(
      hasUnsavedSeoChanges(
        { ...DEFAULT_SITE_SEO_CONFIG, siteTitle: 'Rentmojo — Updated Title 2026' },
        DEFAULT_SITE_SEO_CONFIG
      ),
      true
    );
  });
});

describe('Visitor IP Logging, Deduplication & Filtering', () => {
  it('generates Firestore-safe deterministic document IDs from IPv4 and IPv6', () => {
    assert.equal(buildVisitorDocIdFromIp('103.21.124.88'), 'vis_103_21_124_88');
    assert.equal(
      buildVisitorDocIdFromIp('2401:4900:1c2a::1'),
      'vis_2401_4900_1c2a_1'
    );
  });

  it('detects device type and browser summary from User-Agent strings', () => {
    const mobile = parseDeviceAndBrowser(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
    );
    assert.equal(mobile.deviceType, 'Mobile');
    assert.ok(mobile.browserSummary.includes('Safari'));
    assert.ok(mobile.browserSummary.includes('iOS'));

    const desktop = parseDeviceAndBrowser(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36'
    );
    assert.equal(desktop.deviceType, 'Desktop');
    assert.equal(desktop.browserSummary, 'Chrome · Windows');
  });

  it('deduplicates same IP and increments visitCount while preserving firstSeenIso', () => {
    const first = upsertVisitorIpRecord([], {
      ipAddress: '49.36.120.14',
      city: 'Mumbai',
      region: 'Maharashtra',
      country: 'India',
      pincode: '400001',
      path: '/',
      referrer: 'https://google.com',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/125.0.0.0',
      nowIso: '2026-11-22T01:00:00.000Z',
    });

    assert.equal(first.nextList.length, 1);
    assert.equal(first.record.visitCount, 1);
    assert.equal(first.record.landingPath, '/');

    const second = upsertVisitorIpRecord(first.nextList, {
      ipAddress: '49.36.120.14',
      city: 'Mumbai',
      region: 'Maharashtra',
      country: 'India',
      path: '/?cat=mobiles',
      visitorType: 'Customer',
      customerName: 'Aarav Sharma',
      customerEmail: 'aarav@example.com',
      nowIso: '2026-11-22T02:15:00.000Z',
    });

    assert.equal(second.nextList.length, 1);
    assert.equal(second.record.visitCount, 2);
    assert.equal(second.record.firstSeenIso, '2026-11-22T01:00:00.000Z');
    assert.equal(second.record.lastSeenIso, '2026-11-22T02:15:00.000Z');
    assert.equal(second.record.landingPath, '/');
    assert.equal(second.record.lastPath, '/?cat=mobiles');
    assert.deepEqual(second.record.recentPaths, ['/?cat=mobiles', '/']);
    assert.equal(second.record.customerName, 'Aarav Sharma');
  });

  it('filters visitor IP logs by search query, device, browser, and landing path and exports valid CSV', () => {
    const r1 = upsertVisitorIpRecord([], {
      ipAddress: '103.21.124.88',
      city: 'Pune',
      region: 'Maharashtra',
      path: '/?cat=mobiles',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1',
      nowIso: '2026-11-22T01:00:00.000Z',
    });
    const r2 = upsertVisitorIpRecord(r1.nextList, {
      ipAddress: '182.75.44.19',
      city: 'Bengaluru',
      region: 'Karnataka',
      path: '/',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X) Chrome/125.0.0.0',
      customerName: 'Priya, Ops',
      nowIso: '2026-11-22T02:00:00.000Z',
    });

    const mobileOnly = filterVisitorIpLogs(r2.nextList, '', 'Mobile');
    assert.equal(mobileOnly.length, 1);
    assert.equal(mobileOnly[0].ipAddress, '103.21.124.88');

    const safariOnly = filterVisitorIpLogs(r2.nextList, '', 'All', 'Safari', 'All');
    assert.equal(safariOnly.length, 1);
    assert.equal(safariOnly[0].ipAddress, '103.21.124.88');

    const pathOnly = filterVisitorIpLogs(r2.nextList, '', 'All', 'All', '/?cat=mobiles');
    assert.equal(pathOnly.length, 1);
    assert.equal(pathOnly[0].ipAddress, '103.21.124.88');

    const searchByCity = filterVisitorIpLogs(r2.nextList, 'bengaluru', 'All');
    assert.equal(searchByCity.length, 1);
    assert.equal(searchByCity[0].ipAddress, '182.75.44.19');

    const csv = buildVisitorCsv(r2.nextList);
    assert.ok(csv.includes('IP Address,City,Region'));
    assert.ok(csv.includes('182.75.44.19'));
    assert.ok(csv.includes('"Priya, Ops"'));
  });
});
