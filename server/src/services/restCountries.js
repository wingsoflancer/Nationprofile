import { config } from '../config.js';
import { fetchJson, SourceError } from '../lib/http.js';

const SOURCE = 'REST Countries';
const BASE_URL = 'https://api.restcountries.com/countries/v5';
const PAGE_SIZE = 100; // maximum on the free plan

const FIELDS = [
  'names.common',
  'names.official',
  'names.alternates',
  'names.native',
  'codes.alpha_2',
  'codes.alpha_3',
  'flag.emoji',
  'flag.url_png',
  'flag.url_svg',
  'region',
  'subregion',
  'capitals',
  'population',
  'area',
  'languages',
  'currencies',
  'borders',
].join(',');

/** Fetch every country (about 250) from REST Countries v5, page by page. */
export async function fetchAllCountries() {
  const key = config.restCountriesApiKey;
  if (!key) {
    throw new SourceError(
      SOURCE,
      'REST_COUNTRIES_API_KEY is not set. Get a free key at https://restcountries.com/sign-up and add it to server/.env.',
    );
  }

  const countries = [];
  for (let offset = 0; offset < 2000; offset += PAGE_SIZE) {
    const url = `${BASE_URL}?limit=${PAGE_SIZE}&offset=${offset}&response_fields=${FIELDS}`;
    const body = await fetchJson(url, {
      source: SOURCE,
      headers: { Authorization: `Bearer ${key}` },
      timeoutMs: 30_000,
    });
    if (body?.data?._demo) {
      throw new SourceError(SOURCE, 'The demo API key only returns sample data. Use your own key from restcountries.com.');
    }
    const objects = body?.data?.objects ?? [];
    countries.push(...objects);
    if (!body?.data?.meta?.more || objects.length === 0) break;
  }
  return countries;
}

const toNumber = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);
const asArray = (value) => (Array.isArray(value) ? value : value && typeof value === 'object' ? Object.values(value) : []);

/** Turn one REST Countries v5 object into a row for the `countries` table. */
export function normalizeCountry(raw) {
  const code = raw?.codes?.alpha_3;
  if (!code) return null;

  const names = raw.names ?? {};
  const capitals = asArray(raw.capitals);
  const capital = capitals.find((c) => c?.attributes?.primary) ?? capitals[0] ?? null;
  const nativeName =
    Object.values(names.native ?? {})
      .map((n) => n?.common)
      .find((n) => n && n !== names.common) ?? null;

  const languages = asArray(raw.languages)
    .map((l) => ({ code: l?.iso639_3 ?? l?.iso639_1 ?? null, name: l?.name ?? null, nativeName: l?.native_name ?? null }))
    .filter((l) => l.name);

  const currencies = asArray(raw.currencies)
    .filter((c) => c?.code)
    .map((c) => ({ code: c.code, name: c.name ?? c.code, symbol: c.symbol ?? null }));

  return {
    code: code.toUpperCase(),
    code2: raw.codes?.alpha_2 ?? null,
    name: names.common ?? code,
    officialName: names.official ?? names.common ?? code,
    nativeName,
    altSpellings: JSON.stringify(asArray(names.alternates).filter((s) => typeof s === 'string')),
    flagEmoji: raw.flag?.emoji ?? null,
    flagUrl: raw.flag?.url_png ?? raw.flag?.url_svg ?? null,
    region: raw.region || 'Other',
    subregion: raw.subregion || null,
    capital: capital?.name ?? null,
    capitalLat: toNumber(capital?.coordinates?.lat),
    capitalLng: toNumber(capital?.coordinates?.lng),
    population: toNumber(raw.population) === null ? null : Math.round(raw.population),
    areaKm2: toNumber(raw.area?.kilometers),
    languages: JSON.stringify(languages),
    currencies: JSON.stringify(currencies),
    borders: JSON.stringify(asArray(raw.borders).filter((b) => typeof b === 'string')),
  };
}
