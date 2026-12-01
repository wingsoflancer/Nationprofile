import { fetchJson, SourceError } from '../lib/http.js';
import { HOUR, MemoryCache } from '../lib/memoryCache.js';

const SOURCE = 'ExchangeRate-API';
const ratesCache = new MemoryCache();

/** Rates against USD for every currency. One call covers every country; cached for an hour. */
export function getRates() {
  return ratesCache.wrap('USD', HOUR, async () => {
    const body = await fetchJson('https://open.er-api.com/v6/latest/USD', { source: SOURCE, timeoutMs: 6_000 });
    if (body?.result !== 'success' || !body.rates) {
      throw new SourceError(SOURCE, 'ExchangeRate-API did not return any rates.');
    }
    return {
      rates: body.rates,
      updatedAt: body.time_last_update_unix ? new Date(body.time_last_update_unix * 1000).toISOString() : null,
    };
  });
}

export function clearRatesCache() {
  ratesCache.clear();
}

/** How much of each local currency you get for 1 USD, 1 EUR and 1 GBP. */
export function convert(currencies, rates) {
  const withRates = currencies
    .filter((c) => typeof rates[c.code] === 'number')
    .map((c) => {
      const perUSD = rates[c.code];
      return {
        ...c,
        perUSD,
        perEUR: rates.EUR ? perUSD / rates.EUR : null,
        perGBP: rates.GBP ? perUSD / rates.GBP : null,
      };
    });
  if (currencies.length > 0 && withRates.length === 0) {
    const codes = currencies.map((c) => c.code).join(', ');
    throw new SourceError(SOURCE, `No exchange rate is available for ${codes}.`);
  }
  return withRates;
}
