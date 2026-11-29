export interface DetectedIpLocation {
  city: string;
  region: string;
  country: string;
  cityArea: string;
  pincode: string;
  ip: string;
  provider?: string;
}

export interface CityPreset {
  name: string;
  city: string;
  state: string;
  samplePin: string;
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
  'orissa': 'Odisha',
  'pondicherry': 'Puducherry',
  'uttaranchal': 'Uttarakhand',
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
 * Formats a clean "City, State" display string from IP geolocation fields.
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
  if (!cleaned || cleaned === 'All Over India' || cleaned === AUTO_DETECT_CITY_VALUE) {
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
  provider: 'ipinfo' | 'geojs' | 'ipwho' | 'ipapi' | 'freeipapi',
  payload: Record<string, unknown> | null | undefined
): { city: string; region: string; country: string; postal: string; ip: string } | null {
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
  }

  const city = normalizeCityName(rawCity);
  const region = normalizeRegionName(rawRegion);
  const country = normalizeCountryName(rawCountry);
  const postal = rawPostal.replace(/\D/g, '').slice(0, 6);
  const ip = rawIp.trim();

  if (!ip && !city && !region) {
    return null;
  }

  return { city, region, country, postal, ip };
}

/**
 * Resolves a matching preset pincode when the IP provider omits postal code.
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

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 4000
): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/**
 * Automatically detects the visitor's real City, State, Country, Pincode, and IP
 * directly from their browser's public IP address using fast CORS-enabled providers.
 * Always fetches fresh with `cache: 'no-store'` and never defaults to a hardcoded city.
 */
export async function detectVisitorLocationFromIp(
  knownCities: ReadonlyArray<{ name: string; city?: string; samplePin: string }>
): Promise<DetectedIpLocation> {
  const providers: Array<{
    name: 'ipinfo' | 'geojs' | 'ipwho' | 'ipapi' | 'freeipapi';
    url: string;
  }> = [
    { name: 'ipinfo', url: 'https://ipinfo.io/json' },
    { name: 'geojs', url: 'https://get.geojs.io/v1/ip/geo.json' },
    { name: 'ipwho', url: 'https://ipwho.is/' },
    { name: 'ipapi', url: 'https://ipapi.co/json/' },
    { name: 'freeipapi', url: 'https://freeipapi.com/api/json' },
  ];

  let city = '';
  let region = '';
  let country = '';
  let postal = '';
  let ip = '';
  let winningProvider = '';

  for (const provider of providers) {
    const raw = await fetchJsonWithTimeout(provider.url, 4000);
    const parsed = parseProviderGeoPayload(provider.name, raw);
    if (!parsed) continue;

    if (!city && parsed.city) city = parsed.city;
    if (!region && parsed.region) region = parsed.region;
    if (!country && parsed.country) country = parsed.country;
    if (!postal && parsed.postal.length === 6) postal = parsed.postal;
    if (!ip && parsed.ip) ip = parsed.ip;
    if (!winningProvider && (parsed.city || parsed.region)) {
      winningProvider = provider.name;
    }

    // Stop as soon as we have IP + both city and state/region
    if (ip && city && region) {
      break;
    }
  }

  // Final pure-IP fallback if all geo APIs were blocked
  if (!ip) {
    const ipify = await fetchJsonWithTimeout('https://api.ipify.org?format=json', 3500);
    if (ipify && typeof ipify.ip === 'string') {
      ip = ipify.ip.trim();
    }
  }

  const resolvedCountry = country || 'India';
  const cityArea =
    city || region ? formatCityStateLabel(city, region, resolvedCountry) : 'All Over India';
  const resolvedPin = resolvePincodeForCity(postal, city, knownCities);

  return {
    city,
    region,
    country: resolvedCountry,
    cityArea,
    pincode: resolvedPin,
    ip: ip || '127.0.0.1',
    provider: winningProvider || undefined,
  };
}
