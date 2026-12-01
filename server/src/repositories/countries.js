import { prisma } from '../lib/db.js';

const parseJson = (text, fallback) => {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
};

function toCountry(row) {
  return {
    ...row,
    altSpellings: parseJson(row.altSpellings, []),
    languages: parseJson(row.languages, []),
    currencies: parseJson(row.currencies, []),
    borders: parseJson(row.borders, []),
  };
}

/** The light version used by search and the continent grid. */
function toListItem(c) {
  return {
    code: c.code,
    code2: c.code2,
    name: c.name,
    officialName: c.officialName,
    altSpellings: c.altSpellings,
    flagEmoji: c.flagEmoji,
    flagUrl: c.flagUrl,
    region: c.region,
    subregion: c.subregion,
    capital: c.capital,
    population: c.population,
    areaKm2: c.areaKm2,
  };
}

// ~250 rows, so the whole list is kept in memory and cleared after each sync.
let allCache = null;

async function loadAll() {
  if (!allCache) {
    const rows = await prisma.country.findMany({ orderBy: { name: 'asc' } });
    allCache = rows.map(toCountry);
  }
  return allCache;
}

export function invalidateCountryCache() {
  allCache = null;
}

const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  population: (a, b) => (b.population ?? -1) - (a.population ?? -1) || a.name.localeCompare(b.name),
  area: (a, b) => (b.areaKm2 ?? -1) - (a.areaKm2 ?? -1) || a.name.localeCompare(b.name),
};
export const SORT_OPTIONS = Object.keys(SORTS);

const sameText = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();

export async function listCountries({ region, subregion, sort = 'name' } = {}) {
  const all = await loadAll();
  return all
    .filter((c) => !region || sameText(c.region, region))
    .filter((c) => !subregion || sameText(c.subregion, subregion))
    .sort(SORTS[sort] ?? SORTS.name)
    .map(toListItem);
}

export async function listContinents() {
  const all = await loadAll();
  const byRegion = new Map();
  for (const c of all) {
    if (!byRegion.has(c.region)) byRegion.set(c.region, new Map());
    const subs = byRegion.get(c.region);
    const sub = c.subregion ?? 'Other';
    subs.set(sub, (subs.get(sub) ?? 0) + 1);
  }
  return [...byRegion.entries()]
    .map(([name, subs]) => ({
      name,
      slug: name.toLowerCase(),
      count: [...subs.values()].reduce((a, b) => a + b, 0),
      subregions: [...subs.entries()]
        .map(([subName, count]) => ({ name: subName, count }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCountry(code) {
  const row = await prisma.country.findUnique({ where: { code: code.toUpperCase() } });
  return row ? toCountry(row) : null;
}

export async function getListItemsByCodes(codes) {
  const wanted = new Set(codes.map((c) => c.toUpperCase()));
  const all = await loadAll();
  return all.filter((c) => wanted.has(c.code)).map(toListItem);
}

export async function getAllCodes() {
  const all = await loadAll();
  return all.map((c) => c.code);
}

export function countCountries() {
  return prisma.country.count();
}

/** Insert or update every row in one transaction. Rows come from normalizeCountry(). */
export async function upsertCountries(rows) {
  await prisma.$transaction(
    rows.map((row) => prisma.country.upsert({ where: { code: row.code }, create: row, update: row })),
  );
  invalidateCountryCache();
}
