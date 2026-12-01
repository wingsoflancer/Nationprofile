import { createApp } from './app.js';
import { config } from './config.js';
import { initDb } from './lib/db.js';
import { countCountries } from './repositories/countries.js';
import { failAbandonedRuns } from './repositories/syncRuns.js';
import { isSyncStale, runFullSync } from './services/sync.js';

const DAY = 24 * 60 * 60 * 1000;

async function syncIfNeeded() {
  if ((await countCountries()) === 0) {
    console.log('[sync] The database is empty, so it is being filled now. This takes a minute or two.');
    await runFullSync();
  } else if (await isSyncStale()) {
    console.log(`[sync] Data is older than ${config.syncMaxAgeDays} days, refreshing in the background.`);
    await runFullSync();
  }
}

await initDb();
await failAbandonedRuns();

createApp().listen(config.port, () => {
  console.log(`[server] API listening on http://localhost:${config.port}`);
  if (!config.restCountriesApiKey) {
    console.warn('[server] REST_COUNTRIES_API_KEY is not set in server/.env, so countries cannot be loaded.');
  }
});

if (config.autoSync) {
  const run = () => syncIfNeeded().catch((err) => console.error('[sync] Background sync failed:', err));
  run();
  setInterval(run, DAY).unref();
}
