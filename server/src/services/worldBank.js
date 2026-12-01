import { fetchJson, SourceError } from '../lib/http.js';

const SOURCE = 'World Bank';
const BASE_URL = 'https://api.worldbank.org/v2/country';
const FIRST_YEAR = 2000;

export const INDICATORS = [
  { id: 'NY.GDP.MKTP.CD', key: 'gdp', label: 'GDP', unit: 'usd', note: 'Current US$' },
  { id: 'NY.GDP.PCAP.CD', key: 'gdpPerCapita', label: 'GDP per person', unit: 'usd', note: 'Current US$' },
  { id: 'SP.DYN.LE00.IN', key: 'lifeExpectancy', label: 'Life expectancy', unit: 'years', note: 'Years at birth' },
  { id: 'SL.UEM.TOTL.ZS', key: 'unemployment', label: 'Unemployment', unit: 'percent', note: '% of labour force' },
  { id: 'SP.POP.TOTL', key: 'population', label: 'Population', unit: 'people', note: 'Total' },
];

const dateRange = () => `${FIRST_YEAR}:${new Date().getFullYear()}`;

/**
 * The World Bank answers with [metadata, rows]. Rows can be null (no data), and
 * errors come back as [{ message: [...] }] with HTTP 200.
 */
export function parseIndicatorResponse(body) {
  if (!Array.isArray(body)) throw new SourceError(SOURCE, 'The World Bank sent an unexpected response.');
  const [meta, rows] = body;
  if (meta?.message) {
    const detail = Array.isArray(meta.message) ? meta.message[0]?.value : meta.message;
    const err = new SourceError(SOURCE, `The World Bank has no data for this request${detail ? ` (${detail})` : ''}.`);
    err.noData = true; // e.g. a territory the World Bank doesn't cover
    throw err;
  }
  const parsed = (rows ?? [])
    .map((row) => ({
      countryCode: row?.countryiso3code || null,
      indicator: row?.indicator?.id ?? null,
      year: Number(row?.date),
      value: typeof row?.value === 'number' && Number.isFinite(row.value) ? row.value : null,
    }))
    .filter((row) => row.countryCode && row.indicator && Number.isInteger(row.year));
  return { pages: Number(meta?.pages) || 1, rows: parsed };
}

async function fetchAllPages(baseUrl, timeoutMs) {
  const all = [];
  for (let page = 1; page <= 50; page++) {
    const body = await fetchJson(`${baseUrl}&page=${page}`, { source: SOURCE, timeoutMs });
    const { pages, rows } = parseIndicatorResponse(body);
    all.push(...rows);
    if (page >= pages) break;
  }
  return all;
}

/** One indicator for every country and region, every year since 2000. */
export function fetchIndicatorForAll(indicatorId) {
  const url = `${BASE_URL}/all/indicator/${indicatorId}?format=json&date=${dateRange()}&per_page=20000`;
  return fetchAllPages(url, 60_000);
}

/**
 * Every indicator for one country (used when a country is missing from the database).
 * A country the World Bank doesn't cover gives no rows rather than an error.
 */
export async function fetchAllIndicatorsForCountry(iso3) {
  try {
    const results = await Promise.all(
      INDICATORS.map((ind) =>
        fetchAllPages(`${BASE_URL}/${iso3}/indicator/${ind.id}?format=json&date=${dateRange()}&per_page=100`, 15_000),
      ),
    );
    return results.flat();
  } catch (err) {
    if (err.noData) return [];
    throw err;
  }
}

/** Shape stored rows into what the Economy card needs. */
export function buildIndicators(rows) {
  return INDICATORS.map((ind) => {
    const series = rows
      .filter((r) => r.indicator === ind.id && r.value !== null)
      .sort((a, b) => a.year - b.year)
      .map(({ year, value }) => ({ year, value }));
    return {
      key: ind.key,
      label: ind.label,
      unit: ind.unit,
      note: ind.note,
      latest: series.at(-1) ?? null,
      series,
    };
  });
}
