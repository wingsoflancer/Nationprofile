// Fill or refresh the database from REST Countries, the World Bank and Wikipedia.
//
//   npm run db:sync                      everything
//   npm run db:sync -- --only=worldbank  one source (restcountries | worldbank | wikipedia)
//   npm run db:sync -- --missing         Wikipedia: only countries without a summary yet

import { initDb, prisma } from '../src/lib/db.js';
import { runFullSync } from '../src/services/sync.js';

const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--only='))?.split('=')[1] ?? null;
const SOURCES = ['restcountries', 'worldbank', 'wikipedia'];

if (only && !SOURCES.includes(only)) {
  console.error(`--only must be one of: ${SOURCES.join(', ')}`);
  process.exit(1);
}

await initDb();
const results = await runFullSync({ only, wikipediaOnlyMissing: args.includes('--missing') });
await prisma.$disconnect();

console.log('\nSummary');
let failed = false;
for (const [source, result] of Object.entries(results)) {
  console.log(`  ${source.padEnd(14)} ${result.ok ? `ok, ${result.rows} rows` : `FAILED: ${result.error}`}`);
  if (!result.ok) failed = true;
}
if (Object.keys(results).length === 0 || (only === null && !results.restcountries)) {
  console.log('  Nothing was synced.');
}
process.exit(failed ? 1 : 0);
