import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCityStateLabel,
  normalizeCityName,
  normalizeCountryName,
  normalizeRegionName,
  parseCityStateParts,
  parseProviderGeoPayload,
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

test('parseProviderGeoPayload normalizes ipinfo, geojs, ipwho, ipapi, and freeipapi responses', () => {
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
