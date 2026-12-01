import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { initDb, prisma } from '../src/lib/db.js';
import { invalidateCountryCache, upsertCountries } from '../src/repositories/countries.js';
import { clearAggregatorCaches } from '../src/services/aggregator.js';
import { clearRatesCache } from '../src/services/currency.js';
import { normalizeCountry } from '../src/services/restCountries.js';
import { runFullSync } from '../src/services/sync.js';
import { antarctica, canada, southAfrica } from './fixtures/restCountries.js';

const app = createApp();

const country = (code, name, region, subregion, extra = {}) =>
  normalizeCountry({
    names: { common: name, official: name },
    codes: { alpha_3: code, alpha_2: code.slice(0, 2) },
    region,
    subregion,
    capitals: [{ attributes: { primary: true }, name: `${name} City`, coordinates: { lat: 10, lng: 20 } }],
    currencies: [{ code: 'JPY', name: 'Japanese yen', symbol: '¥' }],
    ...extra,
  });

const json = (body) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });

/** Fake outside APIs: weather is down, the rest answer. */
function fakeFetch(url) {
  const u = String(url);
  if (u.includes('open-meteo')) return Promise.reject(new TypeError('fetch failed'));
  if (u.includes('er-api')) {
    return Promise.resolve(json({ result: 'success', rates: { USD: 1, EUR: 0.9, GBP: 0.8, JPY: 150, CAD: 1.4 } }));
  }
  if (u.includes('wikipedia')) {
    return Promise.resolve(json({ type: 'standard', title: 'China', extract: 'China is a country in East Asia.' }));
  }
  return Promise.reject(new Error(`Unexpected fetch in test: ${u}`));
}

beforeAll(async () => {
  await initDb();
  await prisma.worldBankValue.deleteMany();
  await prisma.wikipediaSummary.deleteMany();
  await prisma.syncRun.deleteMany();
  await prisma.country.deleteMany();
  invalidateCountryCache();

  await upsertCountries([
    country('JPN', 'Japan', 'Asia', 'Eastern Asia', { population: 124000000, area: { kilometers: 377975 } }),
    country('CHN', 'China', 'Asia', 'Eastern Asia', { population: 1400000000, area: { kilometers: 9600000 } }),
    country('IND', 'India', 'Asia', 'Southern Asia', { population: 1450000000, area: { kilometers: 3287000 } }),
    normalizeCountry(antarctica),
  ]);
  await prisma.wikipediaSummary.create({
    data: { countryCode: 'JPN', title: 'Japan', extract: 'Japan is an island country.', pageUrl: 'https://en.wikipedia.org/wiki/Japan' },
  });
  await prisma.worldBankValue.createMany({
    data: [
      { countryCode: 'JPN', indicator: 'NY.GDP.MKTP.CD', year: 2024, value: 4.0e12 },
      { countryCode: 'JPN', indicator: 'NY.GDP.MKTP.CD', year: 2025, value: 4.4e12 },
    ],
  });
  // A finished World Bank sync means "no rows" is a real answer, not something to fetch.
  await prisma.syncRun.create({ data: { source: 'worldbank', status: 'success', finishedAt: new Date() } });
});

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(fakeFetch));
  clearAggregatorCaches();
  clearRatesCache();
});

afterAll(async () => {
  vi.unstubAllGlobals();
  await prisma.$disconnect();
});

describe('GET /api/countries', () => {
  it('filters by continent, case-insensitively, sorted by name', async () => {
    const res = await request(app).get('/api/countries?region=asia');
    expect(res.status).toBe(200);
    expect(res.body.map((c) => c.code)).toEqual(['CHN', 'IND', 'JPN']);
    expect(res.body[0]).toMatchObject({ name: 'China', capital: 'China City', subregion: 'Eastern Asia' });
  });

  it('filters by subregion and sorts by population', async () => {
    const res = await request(app).get('/api/countries?region=Asia&subregion=Eastern%20Asia&sort=population');
    expect(res.body.map((c) => c.code)).toEqual(['CHN', 'JPN']);
  });

  it('rejects an unknown sort', async () => {
    expect((await request(app).get('/api/countries?sort=size')).status).toBe(400);
  });
});

describe('GET /api/continents', () => {
  it('counts countries per continent and subregion', async () => {
    const res = await request(app).get('/api/continents');
    const asia = res.body.find((c) => c.name === 'Asia');
    expect(asia).toEqual({
      name: 'Asia',
      slug: 'asia',
      count: 3,
      subregions: [
        { name: 'Eastern Asia', count: 2 },
        { name: 'Southern Asia', count: 1 },
      ],
    });
  });
});

describe('GET /api/countries/:code', () => {
  it('returns every section, with a failed source marked as an error', async () => {
    const res = await request(app).get('/api/countries/jpn');
    expect(res.status).toBe(200);
    const { sections } = res.body;
    expect(res.body).toMatchObject({ code: 'JPN', name: 'Japan', region: 'Asia' });

    expect(sections.overview).toMatchObject({ status: 'ok', data: { capital: 'Japan City', population: 124000000 } });
    expect(sections.about).toMatchObject({ status: 'ok', data: { title: 'Japan' } });

    const gdp = sections.economy.data.indicators.find((i) => i.key === 'gdp');
    expect(gdp.latest).toEqual({ year: 2025, value: 4.4e12 });

    expect(sections.weather.status).toBe('error');
    expect(sections.weather.error).toMatch(/Open-Meteo/);

    expect(sections.currency.status).toBe('ok');
    expect(sections.currency.data.currencies[0]).toMatchObject({ code: 'JPY', perUSD: 150 });
  });

  it('fetches a missing Wikipedia summary once and saves it', async () => {
    const res = await request(app).get('/api/countries/CHN');
    expect(res.body.sections.about).toMatchObject({ status: 'ok', data: { title: 'China' } });
    expect(await prisma.wikipediaSummary.findUnique({ where: { countryCode: 'CHN' } })).not.toBeNull();
  });

  it('hides weather and currency for a territory without a capital or currency', async () => {
    const res = await request(app).get('/api/countries/ATA');
    expect(res.body.sections.weather).toMatchObject({ status: 'ok', data: null });
    expect(res.body.sections.currency).toMatchObject({ status: 'ok', data: { currencies: [] } });
    expect(res.body.sections.economy.data.indicators.every((i) => i.latest === null)).toBe(true);
  });

  it('returns 404 for unknown or malformed codes', async () => {
    expect((await request(app).get('/api/countries/XYZ')).status).toBe(404);
    expect((await request(app).get('/api/countries/12')).status).toBe(404);
  });
});

describe('sync', () => {
  it('loads countries from REST Countries and keeps the old data if it returns too few', async () => {
    fetch.mockImplementation(async (url) => {
      if (String(url).includes('restcountries')) {
        return json({ data: { objects: [canada, southAfrica], meta: { more: false } } });
      }
      return fakeFetch(url);
    });
    const results = await runFullSync({ only: 'restcountries' });
    expect(results.restcountries.ok).toBe(false);
    expect(results.restcountries.error).toMatch(/only 2 countries/);
    expect(await prisma.country.count()).toBe(4);
    const run = await prisma.syncRun.findFirst({ where: { source: 'restcountries' }, orderBy: { id: 'desc' } });
    expect(run.status).toBe('failed');
  });
});

describe('other routes', () => {
  it('reports health and status', async () => {
    expect((await request(app).get('/api/health')).body).toEqual({ status: 'ok' });
    const status = await request(app).get('/api/status');
    expect(status.body).toMatchObject({ countries: 4, syncing: false });
  });

  it('returns JSON 404 for unknown API paths', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Not found');
  });
});
