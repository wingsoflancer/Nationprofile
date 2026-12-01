import { SourceError } from '../lib/http.js';
import { HOUR, MemoryCache, MINUTE } from '../lib/memoryCache.js';
import * as countries from '../repositories/countries.js';
import * as syncRuns from '../repositories/syncRuns.js';
import * as wikiRepo from '../repositories/wikipedia.js';
import * as worldBankRepo from '../repositories/worldBank.js';
import { convert, getRates } from './currency.js';
import { fetchCurrentWeather } from './weather.js';
import { fetchSummary, titleFor } from './wikipedia.js';
import { buildIndicators, fetchAllIndicatorsForCountry } from './worldBank.js';

export const SOURCES = {
  overview: { name: 'REST Countries', url: 'https://restcountries.com' },
  about: { name: 'Wikipedia', url: 'https://en.wikipedia.org' },
  economy: { name: 'World Bank', url: 'https://data.worldbank.org' },
  weather: { name: 'Open-Meteo', url: 'https://open-meteo.com' },
  currency: { name: 'ExchangeRate-API', url: 'https://www.exchangerate-api.com' },
};

const weatherCache = new MemoryCache();
const wikiFailures = new MemoryCache(); // avoid re-asking Wikipedia about a missing article on every view

export function clearAggregatorCaches() {
  weatherCache.clear();
  wikiFailures.clear();
}

const toIso = (date) => (date instanceof Date ? date.toISOString() : date ?? null);

/** Run one section's loader. A failure becomes { status: "error" } instead of failing the page. */
async function section(key, load) {
  const source = SOURCES[key];
  try {
    const { data, fetchedAt } = await load();
    return { status: 'ok', source, fetchedAt: toIso(fetchedAt), data };
  } catch (err) {
    if (!(err instanceof SourceError)) console.error(`[aggregator] ${key} failed:`, err);
    return {
      status: 'error',
      source,
      error: err instanceof SourceError ? err.message : 'Something went wrong loading this section.',
    };
  }
}

async function loadAbout(country) {
  const saved = await wikiRepo.getSummary(country.code);
  if (saved) return { data: summaryData(saved), fetchedAt: saved.fetchedAt };

  const failure = wikiFailures.get(country.code);
  if (failure) throw failure.value;
  try {
    const fresh = await wikiRepo.saveSummary(country.code, await fetchSummary(titleFor(country)));
    return { data: summaryData(fresh), fetchedAt: fresh.fetchedAt };
  } catch (err) {
    // Remember "no article" answers; don't remember temporary ones (rate limits, timeouts, outages).
    const permanent = err instanceof SourceError && (err.status === 404 || (err.status === undefined && !err.cause));
    if (permanent) wikiFailures.set(country.code, err, HOUR);
    throw err;
  }
}

const summaryData = (s) => ({ title: s.title, extract: s.extract, thumbnailUrl: s.thumbnailUrl, pageUrl: s.pageUrl });

async function loadEconomy(country) {
  let rows = await worldBankRepo.getValuesForCountry(country.code);
  // Only fetch on demand before the first full World Bank sync. After that, no rows means the
  // World Bank simply has no data for this country.
  if (rows.length === 0 && !(await syncRuns.lastSuccessfulRun('worldbank'))) {
    await worldBankRepo.replaceCountry(country.code, await fetchAllIndicatorsForCountry(country.code));
    rows = await worldBankRepo.getValuesForCountry(country.code);
  }
  const fetchedAt = rows.reduce((latest, r) => (!latest || r.fetchedAt > latest ? r.fetchedAt : latest), null);
  return { data: { indicators: buildIndicators(rows) }, fetchedAt: fetchedAt ?? new Date() };
}

async function loadWeather(country) {
  if (country.capitalLat === null || country.capitalLng === null) {
    return { data: null, fetchedAt: new Date() }; // no capital, so the card is hidden
  }
  const key = `${country.capitalLat},${country.capitalLng}`;
  const entry = await weatherCache.wrap(key, 15 * MINUTE, () =>
    fetchCurrentWeather(country.capitalLat, country.capitalLng),
  );
  return { data: { ...entry.value, place: country.capital }, fetchedAt: entry.storedAt };
}

async function loadCurrency(country) {
  if (country.currencies.length === 0) return { data: { currencies: [], ratesUpdatedAt: null }, fetchedAt: new Date() };
  const entry = await getRates();
  return {
    data: { currencies: convert(country.currencies, entry.value.rates), ratesUpdatedAt: entry.value.updatedAt },
    fetchedAt: entry.storedAt,
  };
}

/** The combined profile for one country, or null if the code is unknown. */
export async function getProfile(code) {
  const country = await countries.getCountry(code);
  if (!country) return null;

  const [about, economy, weather, currency, neighbours] = await Promise.all([
    section('about', () => loadAbout(country)),
    section('economy', () => loadEconomy(country)),
    section('weather', () => loadWeather(country)),
    section('currency', () => loadCurrency(country)),
    countries.getListItemsByCodes(country.borders),
  ]);

  const overview = {
    status: 'ok',
    source: SOURCES.overview,
    fetchedAt: toIso(country.updatedAt),
    data: {
      officialName: country.officialName,
      nativeName: country.nativeName,
      code2: country.code2,
      flagEmoji: country.flagEmoji,
      flagUrl: country.flagUrl,
      region: country.region,
      subregion: country.subregion,
      capital: country.capital,
      population: country.population,
      areaKm2: country.areaKm2,
      languages: country.languages,
      currencies: country.currencies,
      neighbours: neighbours.map(({ code, code2, name, region, flagUrl }) => ({ code, code2, name, region, flagUrl })),
    },
  };

  return {
    code: country.code,
    name: country.name,
    region: country.region,
    sections: { overview, about, economy, weather, currency },
  };
}
