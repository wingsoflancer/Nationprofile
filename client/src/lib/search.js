/** Lowercase and strip accents, so "cote" matches "Côte d'Ivoire". */
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * Countries matching `query`, best first: exact name or code, then names that
 * start with the query, then other names (official, alternative spellings),
 * then names that only contain it.
 */
export function matchCountries(countries, query, limit = 8) {
  const q = normalize(query);
  if (!q) return [];

  const scored = [];
  for (const country of countries) {
    let score = Infinity;
    if (normalize(country.code) === q || normalize(country.code2) === q) score = 0;

    const names = [country.name, country.officialName, ...(country.altSpellings ?? [])];
    names.forEach((name, i) => {
      const n = normalize(name);
      if (!n) return;
      if (n === q) score = Math.min(score, 0);
      else if (n.startsWith(q)) score = Math.min(score, i === 0 ? 1 : 2);
      else if (n.split(/[\s-]+/).some((word) => word.startsWith(q))) score = Math.min(score, 3);
      else if (q.length >= 3 && n.includes(q)) score = Math.min(score, 4);
    });

    if (score !== Infinity) scored.push({ country, score });
  }

  return scored
    .sort((a, b) => a.score - b.score || a.country.name.localeCompare(b.country.name))
    .slice(0, limit)
    .map((s) => s.country);
}

/** Split `name` around the first match of `query` for highlighting: [before, match, after]. */
export function splitMatch(name, query) {
  const q = String(query ?? '').trim();
  const i = q ? name.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i === -1) return [name, '', ''];
  return [name.slice(0, i), name.slice(i, i + q.length), name.slice(i + q.length)];
}
