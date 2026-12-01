import { describe, expect, it, vi } from 'vitest';
import { SourceError } from '../src/lib/http.js';
import { MemoryCache } from '../src/lib/memoryCache.js';
import { convert } from '../src/services/currency.js';
import { normalizeCountry } from '../src/services/restCountries.js';
import { describeWeather } from '../src/services/weather.js';
import { parseSummary, titleFor } from '../src/services/wikipedia.js';
import { buildIndicators, fetchAllIndicatorsForCountry, parseIndicatorResponse } from '../src/services/worldBank.js';
import { antarctica, canada, southAfrica } from './fixtures/restCountries.js';

describe('normalizeCountry (REST Countries v5)', () => {
  it('maps a full country object to a database row', () => {
    const row = normalizeCountry(canada);
    expect(row).toMatchObject({
      code: 'CAN',
      code2: 'CA',
      name: 'Canada',
      nativeName: null, // native names equal the common name
      flagUrl: 'https://flags.restcountries.com/v5/w640/ca.png',
      region: 'Americas',
      subregion: 'North America',
      capital: 'Ottawa',
      capitalLat: 45.42,
      capitalLng: -75.7,
      population: 41798407,
      areaKm2: 9984670,
    });
    expect(JSON.parse(row.languages)).toEqual([
      { code: 'eng', name: 'English', nativeName: 'English' },
      { code: 'fra', name: 'French', nativeName: 'français' },
    ]);
    expect(JSON.parse(row.currencies)).toEqual([{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }]);
    expect(JSON.parse(row.borders)).toEqual(['USA']);
  });

  it('picks the primary capital, the native name and falls back to the SVG flag', () => {
    const row = normalizeCountry(southAfrica);
    expect(row.capital).toBe('Cape Town');
    expect(row.nativeName).toBe('Suid-Afrika');
    expect(row.flagUrl).toBe('https://flags.restcountries.com/v5/svg/za.svg');
    expect(JSON.parse(row.altSpellings)).toEqual(['ZA', 'RSA']);
  });

  it('handles a territory with no capital, currency or subregion', () => {
    const row = normalizeCountry(antarctica);
    expect(row).toMatchObject({ capital: null, capitalLat: null, subregion: null, region: 'Antarctic' });
    expect(JSON.parse(row.currencies)).toEqual([]);
  });

  it('skips objects without an alpha-3 code', () => {
    expect(normalizeCountry({ names: { common: 'Nowhere' } })).toBeNull();
  });
});

describe('World Bank parsing', () => {
  it('reads rows and keeps empty years as null', () => {
    const body = [
      { page: 1, pages: 1 },
      [
        { indicator: { id: 'NY.GDP.MKTP.CD' }, countryiso3code: 'JPN', date: '2024', value: 4.1e12 },
        { indicator: { id: 'NY.GDP.MKTP.CD' }, countryiso3code: 'JPN', date: '2025', value: null },
        { indicator: { id: 'NY.GDP.MKTP.CD' }, countryiso3code: '', date: '2025', value: 1 },
      ],
    ];
    expect(parseIndicatorResponse(body).rows).toEqual([
      { countryCode: 'JPN', indicator: 'NY.GDP.MKTP.CD', year: 2024, value: 4.1e12 },
      { countryCode: 'JPN', indicator: 'NY.GDP.MKTP.CD', year: 2025, value: null },
    ]);
  });

  it('treats a null data part as no rows', () => {
    expect(parseIndicatorResponse([{ pages: 0 }, null]).rows).toEqual([]);
  });

  it('turns the World Bank error format into a SourceError', () => {
    const body = [{ message: [{ id: '120', key: 'Invalid value', value: 'The provided parameter value is not valid' }] }];
    expect(() => parseIndicatorResponse(body)).toThrow(SourceError);
  });

  it('gives no rows (not an error) for a country the World Bank does not cover', async () => {
    const errorBody = [{ message: [{ id: '120', value: 'The provided parameter value is not valid' }] }];
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(errorBody))));
    try {
      expect(await fetchAllIndicatorsForCountry('ATA')).toEqual([]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('builds indicators with the latest year that has a value', () => {
    const indicators = buildIndicators([
      { indicator: 'SP.DYN.LE00.IN', year: 2022, value: 84.1 },
      { indicator: 'SP.DYN.LE00.IN', year: 2021, value: 84.0 },
      { indicator: 'SP.DYN.LE00.IN', year: 2023, value: null },
    ]);
    const life = indicators.find((i) => i.key === 'lifeExpectancy');
    expect(life.latest).toEqual({ year: 2022, value: 84.1 });
    expect(life.series.map((p) => p.year)).toEqual([2021, 2022]);
    expect(indicators.find((i) => i.key === 'gdp').latest).toBeNull();
  });
});

describe('Wikipedia', () => {
  it('uses title overrides for ambiguous names', () => {
    expect(titleFor({ code: 'GEO', name: 'Georgia' })).toBe('Georgia (country)');
    expect(titleFor({ code: 'JPN', name: 'Japan' })).toBe('Japan');
  });

  it('rejects disambiguation pages', () => {
    expect(() => parseSummary({ type: 'disambiguation', extract: 'Georgia may refer to:' })).toThrow(/several articles/);
  });

  it('reads a normal summary', () => {
    const summary = parseSummary({
      type: 'standard',
      title: 'Japan',
      extract: 'Japan is an island country in East Asia.',
      thumbnail: { source: 'https://upload.wikimedia.org/flag.png' },
      content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Japan' } },
    });
    expect(summary).toEqual({
      title: 'Japan',
      extract: 'Japan is an island country in East Asia.',
      thumbnailUrl: 'https://upload.wikimedia.org/flag.png',
      pageUrl: 'https://en.wikipedia.org/wiki/Japan',
    });
  });
});

describe('weather codes', () => {
  it('maps WMO codes to labels and day/night icons', () => {
    expect(describeWeather(2, true)).toEqual({ label: 'Partly cloudy', icon: 'partly' });
    expect(describeWeather(0, false)).toEqual({ label: 'Clear sky', icon: 'moon' });
    expect(describeWeather(63, false)).toEqual({ label: 'Rain', icon: 'rain' });
    expect(describeWeather(1234)).toEqual({ label: 'Unknown', icon: 'cloud' });
  });
});

describe('currency conversion', () => {
  const rates = { USD: 1, EUR: 0.9, GBP: 0.8, JPY: 150 };

  it('converts against USD, EUR and GBP', () => {
    const [yen] = convert([{ code: 'JPY', name: 'Japanese yen', symbol: '¥' }], rates);
    expect(yen.perUSD).toBe(150);
    expect(yen.perEUR).toBeCloseTo(166.67, 2);
    expect(yen.perGBP).toBeCloseTo(187.5, 2);
  });

  it('fails when none of the currencies has a rate', () => {
    expect(() => convert([{ code: 'XXX', name: 'Nothing' }], rates)).toThrow(/No exchange rate/);
  });
});

describe('MemoryCache', () => {
  it('shares one load between concurrent callers and caches the result', async () => {
    const cache = new MemoryCache();
    let calls = 0;
    const load = async () => ++calls;
    const [a, b] = await Promise.all([cache.wrap('k', 1000, load), cache.wrap('k', 1000, load)]);
    expect(a.value).toBe(1);
    expect(b.value).toBe(1);
    expect((await cache.wrap('k', 1000, load)).value).toBe(1);
    expect(calls).toBe(1);
  });

  it('expires entries', async () => {
    const cache = new MemoryCache();
    cache.set('k', 'v', -1);
    expect(cache.get('k')).toBeUndefined();
  });
});
