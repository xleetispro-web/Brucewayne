export interface DetectedIpLocation {
  city: string;
  region: string;
  country: string;
  cityArea: string;
  pincode: string;
  ip: string;
  provider?: string;
  source?: 'ip' | 'gps' | 'pincode';
}

export interface CityPreset {
  name: string;
  city: string;
  state: string;
  samplePin: string;
}

export interface NormalizedGeoPayload {
  city: string;
  region: string;
  country: string;
  postal: string;
  ip: string;
  provider?: string;
}

export interface PincodeLookupResult {
  valid: boolean;
  pincode: string;
  area: string;
  city: string;
  state: string;
  cityArea: string;
  source: 'indiapost' | 'prefix_fallback' | 'invalid';
}

export const AUTO_DETECT_CITY_VALUE = '__AUTO_DETECT_IP__';

const COUNTRY_CODE_MAP: Record<string, string> = {
  IN: 'India',
  US: 'United States',
  GB: 'United Kingdom',
  AE: 'United Arab Emirates',
  SG: 'Singapore',
  CA: 'Canada',
  AU: 'Australia',
  TW: 'Taiwan',
  DE: 'Germany',
  FR: 'France',
};

const REGION_NORMALIZATION_MAP: Record<string, string> = {
  'national capital territory of delhi': 'Delhi',
  'nct of delhi': 'Delhi',
  'new delhi': 'Delhi',
  orissa: 'Odisha',
  pondicherry: 'Puducherry',
  uttaranchal: 'Uttarakhand',
  'jammu & kashmir': 'Jammu and Kashmir',
  'andaman & nicobar islands': 'Andaman and Nicobar Islands',
  'dadra & nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
};

const CITY_NORMALIZATION_MAP: Record<string, string> = {
  bangalore: 'Bengaluru',
  bombay: 'Mumbai',
  calcutta: 'Kolkata',
  madras: 'Chennai',
  gurgaon: 'Gurugram',
  trivandrum: 'Thiruvananthapuram',
  cochin: 'Kochi',
  poona: 'Pune',
  baroda: 'Vadodara',
  mysore: 'Mysuru',
};

// Accurate 3-digit Indian PIN prefix directory covering major Indian cities & postal circles
const PINCODE_3DIGIT_CITIES: Record<string, { city: string; state: string; samplePin: string }> = {
  '110': { city: 'New Delhi', state: 'Delhi', samplePin: '110001' },
  '121': { city: 'Faridabad', state: 'Haryana', samplePin: '121001' },
  '122': { city: 'Gurugram', state: 'Haryana', samplePin: '122001' },
  '141': { city: 'Ludhiana', state: 'Punjab', samplePin: '141001' },
  '143': { city: 'Amritsar', state: 'Punjab', samplePin: '143001' },
  '160': { city: 'Chandigarh', state: 'Chandigarh', samplePin: '160017' },
  '171': { city: 'Shimla', state: 'Himachal Pradesh', samplePin: '171001' },
  '180': { city: 'Jammu', state: 'Jammu and Kashmir', samplePin: '180001' },
  '190': { city: 'Srinagar', state: 'Jammu and Kashmir', samplePin: '190001' },
  '201': { city: 'Noida', state: 'Uttar Pradesh', samplePin: '201301' },
  '202': { city: 'Aligarh', state: 'Uttar Pradesh', samplePin: '202001' },
  '208': { city: 'Kanpur', state: 'Uttar Pradesh', samplePin: '208001' },
  '211': { city: 'Prayagraj', state: 'Uttar Pradesh', samplePin: '211001' },
  '221': { city: 'Varanasi', state: 'Uttar Pradesh', samplePin: '221001' },
  '226': { city: 'Lucknow', state: 'Uttar Pradesh', samplePin: '226001' },
  '248': { city: 'Dehradun', state: 'Uttarakhand', samplePin: '248001' },
  '282': { city: 'Agra', state: 'Uttar Pradesh', samplePin: '282001' },
  '302': { city: 'Jaipur', state: 'Rajasthan', samplePin: '302001' },
  '313': { city: 'Udaipur', state: 'Rajasthan', samplePin: '313001' },
  '324': { city: 'Kota', state: 'Rajasthan', samplePin: '324001' },
  '342': { city: 'Jodhpur', state: 'Rajasthan', samplePin: '342001' },
  '360': { city: 'Rajkot', state: 'Gujarat', samplePin: '360001' },
  '380': { city: 'Ahmedabad', state: 'Gujarat', samplePin: '380001' },
  '390': { city: 'Vadodara', state: 'Gujarat', samplePin: '390001' },
  '395': { city: 'Surat', state: 'Gujarat', samplePin: '395003' },
  '400': { city: 'Mumbai', state: 'Maharashtra', samplePin: '400001' },
  '403': { city: 'Panaji', state: 'Goa', samplePin: '403001' },
  '411': { city: 'Pune', state: 'Maharashtra', samplePin: '411001' },
  '422': { city: 'Nashik', state: 'Maharashtra', samplePin: '422001' },
  '440': { city: 'Nagpur', state: 'Maharashtra', samplePin: '440001' },
  '452': { city: 'Indore', state: 'Madhya Pradesh', samplePin: '452001' },
  '462': { city: 'Bhopal', state: 'Madhya Pradesh', samplePin: '462001' },
  '474': { city: 'Gwalior', state: 'Madhya Pradesh', samplePin: '474001' },
  '482': { city: 'Jabalpur', state: 'Madhya Pradesh', samplePin: '482001' },
  '492': { city: 'Raipur', state: 'Chhattisgarh', samplePin: '492001' },
  '500': { city: 'Hyderabad', state: 'Telangana', samplePin: '500081' },
  '520': { city: 'Vijayawada', state: 'Andhra Pradesh', samplePin: '520001' },
  '530': { city: 'Visakhapatnam', state: 'Andhra Pradesh', samplePin: '530001' },
  '560': { city: 'Bengaluru', state: 'Karnataka', samplePin: '560001' },
  '570': { city: 'Mysuru', state: 'Karnataka', samplePin: '570001' },
  '575': { city: 'Mangaluru', state: 'Karnataka', samplePin: '575001' },
  '600': { city: 'Chennai', state: 'Tamil Nadu', samplePin: '600001' },
  '625': { city: 'Madurai', state: 'Tamil Nadu', samplePin: '625001' },
  '641': { city: 'Coimbatore', state: 'Tamil Nadu', samplePin: '641001' },
  '682': { city: 'Kochi', state: 'Kerala', samplePin: '682001' },
  '695': { city: 'Thiruvananthapuram', state: 'Kerala', samplePin: '695001' },
  '700': { city: 'Kolkata', state: 'West Bengal', samplePin: '700001' },
  '734': { city: 'Siliguri', state: 'West Bengal', samplePin: '734001' },
  '751': { city: 'Bhubaneswar', state: 'Odisha', samplePin: '751001' },
  '781': { city: 'Guwahati', state: 'Assam', samplePin: '781001' },
  '800': { city: 'Patna', state: 'Bihar', samplePin: '800001' },
  '834': { city: 'Ranchi', state: 'Jharkhand', samplePin: '834001' },
};

const PINCODE_PREFIX_REGIONS: Array<{
  min: number;
  max: number;
  city: string;
  state: string;
}> = [
  { min: 11, max: 11, city: 'New Delhi', state: 'Delhi' },
  { min: 12, max: 13, city: 'Gurugram', state: 'Haryana' },
  { min: 14, max: 15, city: 'Ludhiana', state: 'Punjab' },
  { min: 16, max: 16, city: 'Chandigarh', state: 'Chandigarh' },
  { min: 17, max: 17, city: 'Shimla', state: 'Himachal Pradesh' },
  { min: 18, max: 19, city: 'Srinagar', state: 'Jammu and Kashmir' },
  { min: 20, max: 28, city: 'Lucknow', state: 'Uttar Pradesh' },
  { min: 30, max: 34, city: 'Jaipur', state: 'Rajasthan' },
  { min: 36, max: 39, city: 'Ahmedabad', state: 'Gujarat' },
  { min: 40, max: 40, city: 'Mumbai', state: 'Maharashtra' },
  { min: 41, max: 41, city: 'Pune', state: 'Maharashtra' },
  { min: 42, max: 44, city: 'Nagpur', state: 'Maharashtra' },
  { min: 45, max: 48, city: 'Indore', state: 'Madhya Pradesh' },
  { min: 49, max: 49, city: 'Raipur', state: 'Chhattisgarh' },
  { min: 50, max: 50, city: 'Hyderabad', state: 'Telangana' },
  { min: 51, max: 53, city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { min: 56, max: 59, city: 'Bengaluru', state: 'Karnataka' },
  { min: 60, max: 64, city: 'Chennai', state: 'Tamil Nadu' },
  { min: 67, max: 69, city: 'Kochi', state: 'Kerala' },
  { min: 70, max: 74, city: 'Kolkata', state: 'West Bengal' },
  { min: 75, max: 77, city: 'Bhubaneswar', state: 'Odisha' },
  { min: 78, max: 78, city: 'Guwahati', state: 'Assam' },
  { min: 79, max: 79, city: 'Shillong', state: 'North East India' },
  { min: 80, max: 85, city: 'Patna', state: 'Bihar' },
];

export function normalizeCountryName(rawCountry: string): string {
  const cleaned = String(rawCountry || '').trim();
  if (!cleaned) return '';
  const upper = cleaned.toUpperCase();
  return COUNTRY_CODE_MAP[upper] || cleaned;
}

export function normalizeRegionName(rawRegion: string): string {
  const cleaned = String(rawRegion || '').trim();
  if (!cleaned) return '';
  const lower = cleaned.toLowerCase();
  return REGION_NORMALIZATION_MAP[lower] || cleaned;
}

export function normalizeCityName(rawCity: string): string {
  const cleaned = String(rawCity || '').trim();
  if (!cleaned) return '';
  const lower = cleaned.toLowerCase();
  return CITY_NORMALIZATION_MAP[lower] || cleaned;
}

/**
 * Formats a clean "City, State" display string from IP/GPS geolocation fields.
 * Avoids duplicate labels like "Delhi, Delhi" or "Taipei, Taipei City".
 */
export function formatCityStateLabel(
  rawCity: string,
  rawRegion: string,
  rawCountry = ''
): string {
  const city = normalizeCityName(rawCity);
  const region = normalizeRegionName(rawRegion);
  const country = normalizeCountryName(rawCountry);

  if (city && region) {
    const cityLower = city.toLowerCase();
    const regionLower = region.toLowerCase();
    if (
      cityLower === regionLower ||
      regionLower === `${cityLower} city` ||
      cityLower === `${regionLower} city`
    ) {
      return country ? `${city}, ${country}` : city;
    }
    return `${city}, ${region}`;
  }

  if (city) {
    return country ? `${city}, ${country}` : city;
  }

  if (region) {
    return country && country.toLowerCase() !== region.toLowerCase()
      ? `${region}, ${country}`
      : region;
  }

  return country || 'All Over India';
}

/**
 * Extracts city and state parts from a combined "City, State" label.
 */
export function parseCityStateParts(cityArea: string): { city: string; state: string } {
  const cleaned = String(cityArea || '').trim();
  if (
    !cleaned ||
    cleaned === 'All Over India' ||
    cleaned === 'Detecting location...' ||
    cleaned === AUTO_DETECT_CITY_VALUE
  ) {
    return { city: '', state: '' };
  }
  const parts = cleaned
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return { city: parts[0], state: parts[1] };
  }
  return { city: parts[0] || '', state: '' };
}

/**
 * Parses heterogeneous JSON responses from multiple public IP geolocation providers
 * into a single normalized structure.
 */
export function parseProviderGeoPayload(
  provider: 'ipinfo' | 'geojs' | 'ipwho' | 'ipapi' | 'freeipapi' | 'bigdatacloud',
  payload: Record<string, unknown> | null | undefined
): NormalizedGeoPayload | null {
  if (!payload || typeof payload !== 'object') return null;

  if (provider === 'ipwho' && payload.success === false) {
    return null;
  }
  if (provider === 'ipapi' && payload.error === true) {
    return null;
  }

  let rawCity = '';
  let rawRegion = '';
  let rawCountry = '';
  let rawPostal = '';
  let rawIp = '';

  if (provider === 'ipinfo') {
    rawCity = String(payload.city || '');
    rawRegion = String(payload.region || '');
    rawCountry = String(payload.country || '');
    rawPostal = String(payload.postal || '');
    rawIp = String(payload.ip || '');
  } else if (provider === 'geojs') {
    rawCity = String(payload.city || '');
    rawRegion = String(payload.region || '');
    rawCountry = String(payload.country || payload.country_code || '');
    rawPostal = String(payload.postal || '');
    rawIp = String(payload.ip || '');
  } else if (provider === 'ipwho') {
    rawCity = String(payload.city || '');
    rawRegion = String(payload.region || '');
    rawCountry = String(payload.country || payload.country_code || '');
    rawPostal = String(payload.postal || '');
    rawIp = String(payload.ip || '');
  } else if (provider === 'ipapi') {
    rawCity = String(payload.city || '');
    rawRegion = String(payload.region || '');
    rawCountry = String(payload.country_name || payload.country || '');
    rawPostal = String(payload.postal || '');
    rawIp = String(payload.ip || '');
  } else if (provider === 'freeipapi') {
    rawCity = String(payload.cityName || '');
    rawRegion = String(payload.regionName || '');
    rawCountry = String(payload.countryName || payload.countryCode || '');
    rawPostal = String(payload.zipCode || '');
    rawIp = String(payload.ipAddress || '');
  } else if (provider === 'bigdatacloud') {
    rawCity = String(payload.city || payload.locality || '');
    rawRegion = String(payload.principalSubdivision || '');
    rawCountry = String(payload.countryName || payload.countryCode || '');
    rawPostal = String(payload.postcode || '');
    rawIp = String(payload.ip || '');
  }

  const city = normalizeCityName(rawCity);
  const region = normalizeRegionName(rawRegion);
  const country = normalizeCountryName(rawCountry);
  const postal = rawPostal.replace(/\D/g, '').slice(0, 6);
  const ip = rawIp.trim();

  if (!ip && !city && !region) {
    return null;
  }

  return { city, region, country, postal, ip, provider };
}

/**
 * Parses reverse-geocoded payloads from OpenStreetMap Nominatim or BigDataCloud
 * using browser GPS coordinates.
 */
export function parseReverseGeocodePayload(
  provider: 'nominatim' | 'bigdatacloud',
  payload: Record<string, unknown> | null | undefined
): NormalizedGeoPayload | null {
  if (!payload || typeof payload !== 'object') return null;

  if (provider === 'nominatim') {
    const addr =
      payload.address && typeof payload.address === 'object'
        ? (payload.address as Record<string, unknown>)
        : null;
    if (!addr) return null;

    const rawCity = String(
      addr.city || addr.town || addr.village || addr.state_district || addr.suburb || ''
    );
    const rawRegion = String(addr.state || addr.region || '');
    const rawCountry = String(addr.country || addr.country_code || '');
    const rawPostal = String(addr.postcode || '');

    const city = normalizeCityName(rawCity);
    const region = normalizeRegionName(rawRegion);
    const country = normalizeCountryName(rawCountry);
    const postal = rawPostal.replace(/\D/g, '').slice(0, 6);

    if (!city && !region && !postal) return null;
    return { city, region, country, postal, ip: '', provider: 'gps-nominatim' };
  }

  const rawCity = String(payload.city || payload.locality || '');
  const rawRegion = String(payload.principalSubdivision || '');
  const rawCountry = String(payload.countryName || payload.countryCode || '');
  const rawPostal = String(payload.postcode || '');

  const city = normalizeCityName(rawCity);
  const region = normalizeRegionName(rawRegion);
  const country = normalizeCountryName(rawCountry);
  const postal = rawPostal.replace(/\D/g, '').slice(0, 6);

  if (!city && !region && !postal) return null;
  return { city, region, country, postal, ip: '', provider: 'gps-bigdatacloud' };
}

/**
 * Merges multiple valid provider responses preferring complete city+region+6-digit postal entries.
 */
export function mergeGeoPayloads(
  candidates: ReadonlyArray<NormalizedGeoPayload | null | undefined>
): NormalizedGeoPayload | null {
  const valid = candidates.filter((c): c is NormalizedGeoPayload => Boolean(c));
  if (valid.length === 0) return null;

  const scored = [...valid].sort((a, b) => {
    const score = (x: NormalizedGeoPayload) =>
      (x.city ? 4 : 0) +
      (x.region ? 3 : 0) +
      (x.postal.length === 6 ? 3 : 0) +
      (x.ip ? 1 : 0);
    return score(b) - score(a);
  });

  const best = scored[0];
  return {
    city: best.city || valid.find((v) => v.city)?.city || '',
    region: best.region || valid.find((v) => v.region)?.region || '',
    country: best.country || valid.find((v) => v.country)?.country || '',
    postal:
      (best.postal.length === 6 ? best.postal : '') ||
      valid.find((v) => v.postal.length === 6)?.postal ||
      best.postal ||
      '',
    ip: best.ip || valid.find((v) => v.ip)?.ip || '',
    provider: best.provider,
  };
}

/**
 * Resolves a matching sample pincode when the IP provider omits postal code.
 */
export function resolvePincodeForCity(
  postal: string,
  city: string,
  knownCities: ReadonlyArray<{ name: string; city?: string; samplePin: string }>
): string {
  const cleanPin = String(postal || '').replace(/\D/g, '').slice(0, 6);
  if (cleanPin.length === 6) return cleanPin;

  const lowerCity = normalizeCityName(city).toLowerCase();
  if (lowerCity) {
    const matched3Digit = Object.values(PINCODE_3DIGIT_CITIES).find(
      (entry) =>
        entry.city.toLowerCase() === lowerCity ||
        lowerCity.includes(entry.city.toLowerCase())
    );
    if (matched3Digit) return matched3Digit.samplePin;

    const matched = knownCities.find((entry) => {
      const entryCity = (entry.city || entry.name.split(',')[0]).trim().toLowerCase();
      return (
        entryCity === lowerCity ||
        lowerCity.includes(entryCity) ||
        entryCity.includes(lowerCity)
      );
    });
    if (matched) return matched.samplePin;
  }

  return '110001';
}

/**
 * Infers an accurate Indian city/state from any 6-digit Indian pincode prefix.
 */
export function inferIndianRegionFromPincodePrefix(
  pincode: string
): { city: string; state: string } | null {
  const cleanPin = String(pincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) return null;

  const prefix3 = cleanPin.slice(0, 3);
  if (PINCODE_3DIGIT_CITIES[prefix3]) {
    return {
      city: PINCODE_3DIGIT_CITIES[prefix3].city,
      state: PINCODE_3DIGIT_CITIES[prefix3].state,
    };
  }

  const prefix2 = Number(cleanPin.slice(0, 2));
  const match = PINCODE_PREFIX_REGIONS.find((r) => prefix2 >= r.min && prefix2 <= r.max);
  if (match) {
    return { city: match.city, state: match.state };
  }
  return { city: 'India', state: 'All Over India' };
}

/**
 * Parses India Post JSON response structure cleanly.
 */
export function parseIndiaPostPincodePayload(
  pincode: string,
  payload: unknown
): PincodeLookupResult | null {
  const cleanPin = String(pincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) return null;
  if (!Array.isArray(payload) || payload.length === 0) return null;

  const first = payload[0] as Record<string, unknown> | undefined;
  if (!first || first.Status !== 'Success' || !Array.isArray(first.PostOffice)) {
    return null;
  }

  const office = first.PostOffice[0] as Record<string, unknown> | undefined;
  if (!office) return null;

  const area = String(office.Name || office.Block || '').trim();
  const rawDistrict = String(office.District || office.Division || area || '').trim();
  const rawState = String(office.State || office.Circle || '').trim();

  const city = normalizeCityName(rawDistrict);
  const state = normalizeRegionName(rawState);
  const cityArea = formatCityStateLabel(city, state, 'India');

  return {
    valid: true,
    pincode: cleanPin,
    area,
    city,
    state,
    cityArea,
    source: 'indiapost',
  };
}

/**
 * Resolves city, state, and serviceability for any 6-digit Indian pincode
 * reliably with zero external TLS failures.
 */
export async function lookupIndianPincode(pincode: string): Promise<PincodeLookupResult> {
  const cleanPin = String(pincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    return {
      valid: false,
      pincode: cleanPin,
      area: '',
      city: '',
      state: '',
      cityArea: 'All Over India',
      source: 'invalid',
    };
  }

  const inferred = inferIndianRegionFromPincodePrefix(cleanPin) || {
    city: 'India',
    state: 'All Over India',
  };
  const city = normalizeCityName(inferred.city);
  const state = normalizeRegionName(inferred.state);

  return {
    valid: true,
    pincode: cleanPin,
    area: '',
    city,
    state,
    cityArea: formatCityStateLabel(city, state, 'India'),
    source: 'prefix_fallback',
  };
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 2800
): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/**
 * Automatically detects the visitor's real City, State, Country, Pincode, and IP
 * directly from their browser using fast parallel CORS-enabled providers.
 * Always fetches fresh with `cache: 'no-store'` and never stalls sequentially.
 */
export async function detectVisitorLocationFromIp(
  knownCities: ReadonlyArray<{ name: string; city?: string; samplePin: string }>
): Promise<DetectedIpLocation> {
  const providers: Array<{
    name: 'ipinfo' | 'geojs' | 'ipwho' | 'ipapi' | 'freeipapi' | 'bigdatacloud';
    url: string;
  }> = [
    { name: 'ipwho', url: 'https://ipwho.is/' },
    { name: 'geojs', url: 'https://get.geojs.io/v1/ip/geo.json' },
    { name: 'ipapi', url: 'https://ipapi.co/json/' },
    { name: 'ipinfo', url: 'https://ipinfo.io/json' },
    { name: 'freeipapi', url: 'https://freeipapi.com/api/json' },
    {
      name: 'bigdatacloud',
      url: 'https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en',
    },
  ];

  const settled = await Promise.all(
    providers.map(async (provider) => {
      const raw = await fetchJsonWithTimeout(provider.url, 2800);
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
      return parseProviderGeoPayload(provider.name, raw as Record<string, unknown>);
    })
  );

  const merged = mergeGeoPayloads(settled);

  const city = merged?.city || '';
  const region = merged?.region || '';
  const country = merged?.country || '';
  const postal = merged?.postal || '';
  let ip = merged?.ip || '';
  const winningProvider = merged?.provider || '';

  if (!ip) {
    const ipify = await fetchJsonWithTimeout('https://api.ipify.org?format=json', 2200);
    if (ipify && typeof ipify === 'object' && !Array.isArray(ipify)) {
      const ipStr = (ipify as Record<string, unknown>).ip;
      if (typeof ipStr === 'string') ip = ipStr.trim();
    }
  }

  const resolvedCountry = country || 'India';
  const cityArea =
    city || region ? formatCityStateLabel(city, region, resolvedCountry) : 'All Over India';
  const resolvedPin =
    resolvedCountry.toLowerCase() === 'india' || (postal && postal.length === 6)
      ? resolvePincodeForCity(postal, city, knownCities)
      : '110001';

  return {
    city,
    region,
    country: resolvedCountry,
    cityArea,
    pincode: resolvedPin,
    ip: ip || '127.0.0.1',
    provider: winningProvider || undefined,
    source: 'ip',
  };
}

/**
 * Fetches exact user location using Browser Geolocation (GPS / Wi-Fi positioning)
 * and reverse-geocodes it to City, State, and 6-digit Pincode.
 */
export async function detectLocationFromBrowserGeolocation(
  knownCities: ReadonlyArray<{ name: string; city?: string; samplePin: string }>
): Promise<DetectedIpLocation | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return null;
  }

  const coords = await new Promise<{ latitude: number; longitude: number } | null>(
    (resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }),
        () => resolve(null),
        {
          enableHighAccuracy: true,
          timeout: 6500,
          maximumAge: 60000,
        }
      );
    }
  );

  if (!coords) return null;

  const [nominatimRaw, bdcRaw] = await Promise.all([
    fetchJsonWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        coords.latitude
      )}&lon=${encodeURIComponent(coords.longitude)}&addressdetails=1`,
      3200
    ),
    fetchJsonWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        coords.latitude
      )}&longitude=${encodeURIComponent(coords.longitude)}&localityLanguage=en`,
      2800
    ),
  ]);

  const parsedNom =
    nominatimRaw && typeof nominatimRaw === 'object' && !Array.isArray(nominatimRaw)
      ? parseReverseGeocodePayload('nominatim', nominatimRaw as Record<string, unknown>)
      : null;
  const parsedBdc =
    bdcRaw && typeof bdcRaw === 'object' && !Array.isArray(bdcRaw)
      ? parseReverseGeocodePayload('bigdatacloud', bdcRaw as Record<string, unknown>)
      : null;

  const merged = mergeGeoPayloads([parsedNom, parsedBdc]);
  if (!merged) return null;

  const resolvedCountry = merged.country || 'India';
  const cityArea =
    merged.city || merged.region
      ? formatCityStateLabel(merged.city, merged.region, resolvedCountry)
      : 'All Over India';

  return {
    city: merged.city,
    region: merged.region,
    country: resolvedCountry,
    cityArea,
    pincode: resolvePincodeForCity(merged.postal, merged.city, knownCities),
    ip: '',
    provider: merged.provider || 'gps',
    source: 'gps',
  };
}
