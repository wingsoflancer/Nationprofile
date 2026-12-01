import { config } from '../config.js';
import { sleep } from '../lib/http.js';
import * as countries from '../repositories/countries.js';
import * as syncRuns from '../repositories/syncRuns.js';
import * as wikiRepo from '../repositories/wikipedia.js';
import * as worldBankRepo from '../repositories/worldBank.js';
import { fetchAllCountries, normalizeCountry } from './restCountries.js';
import { fetchSummary, titleFor } from './wikipedia.js';
import { fetchIndicatorForAll, INDICATORS } from './worldBank.js';

// Wikipedia rate-limits bursts, so summaries are fetched one at a time with a short pause,
// and a "too many requests" answer waits (as long as Wikipedia asks) and retries.
const WIKIPEDIA_PAUSE_MS = 250;
const WIKIPEDIA_MAX_ATTEMPTS = 4;

async function fetchSummaryPolitely(country) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetchSummary(titleFor(country));
    } catch (err) {
      if (err.status !== 429 || attempt >= WIKIPEDIA_MAX_ATTEMPTS) throw err;
      const waitSeconds = Math.min(err.retryAfterSeconds ?? 5 * attempt, 60);
      console.warn(`[sync] wikipedia: rate limited, waiting ${waitSeconds} s before retrying ${country.code}`);
      await sleep(waitSeconds * 1000);
    }
  }
}

/** Run one source's sync and record it in sync_runs. */
async function recordRun(source, work) {
  const run = await syncRuns.startRun(source);
  const started = Date.now();
  try {
    const { rowsUpdated, note = null } = await work();
    await syncRuns.finishRun(run.id, { status: 'success', rowsUpdated, error: note });
    console.log(`[sync] ${source}: ${rowsUpdated} rows in ${((Date.now() - started) / 1000).toFixed(1)} s`);
    return rowsUpdated;
  } catch (err) {
    await syncRuns.finishRun(run.id, { status: 'failed', error: err.message });
    console.error(`[sync] ${source} failed: ${err.message}`);
    throw err;
  }
}

export function syncCountries() {
  return recordRun('restcountries', async () => {
    const rows = (await fetchAllCountries()).map(normalizeCountry).filter(Boolean);
    if (rows.length < 100) {
      throw new Error(`REST Countries returned only ${rows.length} countries, so the existing data was kept.`);
    }
    await countries.upsertCountries(rows);
    return { rowsUpdated: rows.length };
  });
}

export function syncWorldBank() {
  return recordRun('worldbank', async () => {
    const known = new Set(await countries.getAllCodes());
    if (known.size === 0) throw new Error('No countries in the database yet. Sync REST Countries first.');
    let total = 0;
    for (const indicator of INDICATORS) {
      // The World Bank also returns regional groups such as "World"; keep only real countries.
      const rows = (await fetchIndicatorForAll(indicator.id)).filter((r) => known.has(r.countryCode));
      await worldBankRepo.replaceIndicator(indicator.id, rows);
      total += rows.length;
    }
    return { rowsUpdated: total };
  });
}

export function syncWikipedia({ onlyMissing = false } = {}) {
  return recordRun('wikipedia', async () => {
    let list = await countries.listCountries();
    if (onlyMissing) {
      const have = await wikiRepo.getCodesWithSummary();
      list = list.filter((c) => !have.has(c.code));
    }
    let saved = 0;
    const failed = [];
    for (const [i, country] of list.entries()) {
      try {
        await wikiRepo.saveSummary(country.code, await fetchSummaryPolitely(country));
        saved++;
      } catch (err) {
        failed.push(`${country.code} (${err.message})`);
      }
      if (i < list.length - 1) await sleep(WIKIPEDIA_PAUSE_MS);
    }
    if (failed.length) console.warn(`[sync] wikipedia: no summary for ${failed.length}: ${failed.join(', ')}`);
    return { rowsUpdated: saved, note: failed.length ? `${failed.length} countries had no summary` : null };
  });
}

let running = null;

export const isSyncRunning = () => running !== null;

/**
 * Sync every slow-changing source in order. Only one sync runs at a time;
 * calling this while one is running returns the same promise.
 */
export function runFullSync({ only = null, wikipediaOnlyMissing = false } = {}) {
  if (running) return running;
  const wants = (source) => !only || only === source;

  running = (async () => {
    const results = {};
    const step = async (source, fn) => {
      try {
        results[source] = { ok: true, rows: await fn() };
      } catch (err) {
        results[source] = { ok: false, error: err.message };
      }
    };
    if (wants('restcountries')) await step('restcountries', syncCountries);
    if ((await countries.countCountries()) === 0) return results; // nothing else can work without countries
    if (wants('worldbank')) await step('worldbank', syncWorldBank);
    if (wants('wikipedia')) await step('wikipedia', () => syncWikipedia({ onlyMissing: wikipediaOnlyMissing }));
    return results;
  })().finally(() => {
    running = null;
  });
  return running;
}

/** True when the last successful country sync is older than SYNC_MAX_AGE_DAYS (or never happened). */
export async function isSyncStale() {
  const last = await syncRuns.lastSuccessfulRun('restcountries');
  if (!last?.finishedAt) return true;
  return Date.now() - last.finishedAt.getTime() > config.syncMaxAgeDays * 24 * 60 * 60 * 1000;
}
