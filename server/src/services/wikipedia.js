import overrides from '../../data/wikiTitles.json' with { type: 'json' };
import { fetchJson, SourceError } from '../lib/http.js';

const SOURCE = 'Wikipedia';

/** The Wikipedia article title for a country (some names are ambiguous). */
export function titleFor(country) {
  return overrides[country.code] ?? country.name;
}

export function parseSummary(body) {
  if (body?.type === 'disambiguation') {
    throw new SourceError(SOURCE, 'Wikipedia has several articles with this name, so no summary was picked.');
  }
  if (!body?.extract) throw new SourceError(SOURCE, 'Wikipedia has no summary for this country.');
  return {
    title: body.title,
    extract: body.extract,
    thumbnailUrl: body.thumbnail?.source ?? null,
    pageUrl: body.content_urls?.desktop?.page ?? null,
  };
}

export async function fetchSummary(title) {
  const path = encodeURIComponent(title.replaceAll(' ', '_'));
  const body = await fetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${path}?redirect=true`, {
    source: SOURCE,
    timeoutMs: 8_000,
  });
  return parseSummary(body);
}
