import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectVisitorLocationFromIp,
  formatCityStateLabel,
  inferIndianRegionFromPincodePrefix,
  mergeGeoPayloads,
  normalizeCityName,
  normalizeCountryName,
  normalizeRegionName,
  parseCityStateParts,
  parseIndiaPostPincodePayload,
  parseProviderGeoPayload,
  parseReverseGeocodePayload,
  resolvePincodeForCity,
} from './ipLocationHelpers';

test('formatCityStateLabel returns accurate City, State for any Indian or global city', () => {
  assert.equal(formatCityStateLabel('Jaipur', 'Rajasthan', 'India'), 'Jaipur, Rajasthan');
  assert.equal(formatCityStateLabel('Bangalore', 'Karnataka', 'IN'), 'Bengaluru, Karnataka');
  assert.equal(
    formatCityStateLabel('New Delhi', 'National Capital Territory of Delhi', 'IN'),
    'New Delhi, Delhi'
  );
  assert.equal(formatCityStateLabel('Lucknow', 'Uttar Pradesh', 'India'), 'Lucknow, Uttar Pradesh');
  assert.equal(formatCityStateLabel('Taipei', 'Taipei City', 'Taiwan'), 'Taipei, Taiwan');
  assert.equal(formatCityStateLabel('Chandigarh', 'Chandigarh', 'India'), 'Chandigarh, India');
  assert.equal(formatCityStateLabel('', 'Gujarat', 'India'), 'Gujarat, India');
  assert.equal(formatCityStateLabel('', '', ''), 'All Over India');
});

test('normalize helpers standardize Indian city, state, and country codes', () => {
  assert.equal(normalizeCityName('Bangalore'), 'Bengaluru');
  assert.equal(normalizeCityName('Gurgaon'), 'Gurugram');
  assert.equal(normalizeRegionName('NCT of Delhi'), 'Delhi');
  assert.equal(normalizeRegionName('Orissa'), 'Odisha');
  assert.equal(normalizeCountryName('IN'), 'India');
  assert.equal(normalizeCountryName('US'), 'United States');
});

test('parseProviderGeoPayload normalizes ipinfo, geojs, ipwho, ipapi, freeipapi, and bigdatacloud responses', () => {
  const fromIpInfo = parseProviderGeoPayload('ipinfo', {
    ip: '49.207.12.5',
    city: 'Bangalore',
    region: 'Karnataka',
    country: 'IN',
    postal: '560001',
  });
  assert.deepEqual(fromIpInfo, {
    ip: '49.207.12.5',
    city: 'Bengaluru',
    region: 'Karnataka',
    country: 'India',
    postal: '560001',
    provider: 'ipinfo',
  });

  const fromGeoJs = parseProviderGeoPayload('geojs', {
    ip: '103.55.10.22',
    city: 'Jaipur',
    region: 'Rajasthan',
    country: 'India',
  });
  assert.deepEqual(fromGeoJs, {
    ip: '103.55.10.22',
    city: 'Jaipur',
    region: 'Rajasthan',
    country: 'India',
    postal: '',
    provider: 'geojs',
  });

  const fromFreeIpApi = parseProviderGeoPayload('freeipapi', {
    ipAddress: '117.211.88.4',
    cityName: 'Indore',
    regionName: 'Madhya Pradesh',
    countryName: 'India',
    zipCode: '452001',
  });
  assert.deepEqual(fromFreeIpApi, {
    ip: '117.211.88.4',
    city: 'Indore',
    region: 'Madhya Pradesh',
    country: 'India',
    postal: '452001',
    provider: 'freeipapi',
  });

  const fromBigDataCloud = parseProviderGeoPayload('bigdatacloud', {
    locality: 'Pune',
    principalSubdivision: 'Maharashtra',
    countryName: 'India',
    postcode: '411005',
  });
  assert.deepEqual(fromBigDataCloud, {
    ip: '',
    city: 'Pune',
    region: 'Maharashtra',
    country: 'India',
    postal: '411005',
    provider: 'bigdatacloud',
  });

  // Reject failed provider payloads cleanly
  assert.equal(parseProviderGeoPayload('ipwho', { success: false, message: 'rate limit' }), null);
  assert.equal(parseProviderGeoPayload('ipapi', { error: true, reason: 'RateLimited' }), null);
});

test('parseCityStateParts and resolvePincodeForCity extract clean fields', () => {
  assert.deepEqual(parseCityStateParts('Jaipur, Rajasthan'), {
    city: 'Jaipur',
    state: 'Rajasthan',
  });
  assert.deepEqual(parseCityStateParts('All Over India'), { city: '', state: '' });

  const cities = [
    { name: 'Bengaluru, Karnataka', city: 'Bengaluru', samplePin: '560001' },
    { name: 'Jaipur, Rajasthan', city: 'Jaipur', samplePin: '302001' },
  ];
  assert.equal(resolvePincodeForCity('302018', 'Jaipur', cities), '302018');
  assert.equal(resolvePincodeForCity('', 'Bangalore', cities), '560001');
  assert.equal(resolvePincodeForCity('', 'Unknown Town', cities), '110001');
});

test('parseReverseGeocodePayload and mergeGeoPayloads combine GPS and IP fields cleanly', () => {
  const nom = parseReverseGeocodePayload('nominatim', {
    address: {
      suburb: 'Baner',
      city: 'Pune',
      state: 'Maharashtra',
      country: 'India',
      postcode: '411045',
    },
  });
  assert.deepEqual(nom, {
    city: 'Pune',
    region: 'Maharashtra',
    country: 'India',
    postal: '411045',
    ip: '',
    provider: 'gps-nominatim',
  });

  const merged = mergeGeoPayloads([
    { city: 'Mumbai', region: 'Maharashtra', country: 'India', postal: '', ip: '103.1.2.3', provider: 'geojs' },
    { city: 'Mumbai', region: 'Maharashtra', country: 'India', postal: '400053', ip: '', provider: 'bigdatacloud' },
  ]);
  assert.equal(merged?.postal, '400053');
  assert.equal(merged?.ip, '103.1.2.3');
  assert.equal(merged?.city, 'Mumbai');
});

test('parseIndiaPostPincodePayload and inferIndianRegionFromPincodePrefix resolve valid 6-digit Indian pincodes', () => {
  const parsed = parseIndiaPostPincodePayload('400001', [
    {
      Status: 'Success',
      PostOffice: [{ Name: 'Fort', District: 'Mumbai', State: 'Maharashtra' }],
    },
  ]);
  assert.deepEqual(parsed, {
    valid: true,
    pincode: '400001',
    area: 'Fort',
    city: 'Mumbai',
    state: 'Maharashtra',
    cityArea: 'Mumbai, Maharashtra',
    source: 'indiapost',
  });

  assert.equal(parseIndiaPostPincodePayload('000000', []), null);
  assert.deepEqual(inferIndianRegionFromPincodePrefix('560038'), {
    city: 'Bengaluru',
    state: 'Karnataka',
  });
  assert.deepEqual(inferIndianRegionFromPincodePrefix('411005'), {
    city: 'Pune',
    state: 'Maharashtra',
  });
});

test('detectVisitorLocationFromIp races providers in parallel and merges IP + city + postal accurately', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('ipwho.is')) {
      return new Response(JSON.stringify({ success: false }), { status: 200 });
    }
    if (url.includes('geojs.io')) {
      return new Response(
        JSON.stringify({
          ip: '49.36.99.10',
          city: 'Mumbai',
          region: 'Maharashtra',
          country: 'India',
        }),
        { status: 200 }
      );
    }
    if (url.includes('ipapi.co')) {
      return new Response(
        JSON.stringify({
          ip: '49.36.99.10',
          city: 'Bombay',
          region: 'Maharashtra',
          country_name: 'India',
          postal: '400050',
        }),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify({}), { status: 404 });
  }) as typeof fetch;

  try {
    const res = await detectVisitorLocationFromIp([
      { name: 'Mumbai, Maharashtra', city: 'Mumbai', samplePin: '400001' },
    ]);
    assert.equal(res.city, 'Mumbai');
    assert.equal(res.region, 'Maharashtra');
    assert.equal(res.pincode, '400050');
    assert.equal(res.ip, '49.36.99.10');
    assert.equal(res.cityArea, 'Mumbai, Maharashtra');
  } finally {
    globalThis.fetch = origFetch;
  }
});
