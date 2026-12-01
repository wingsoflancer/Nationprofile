import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Load server/.env without overriding variables that are already set
// (so tests and hosting platforms can set their own values).
const envPath = path.join(serverRoot, '.env');
if (fs.existsSync(envPath)) {
  const parsed = parseEnv(fs.readFileSync(envPath, 'utf8'));
  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

const env = process.env;
const databaseFile = path.resolve(serverRoot, env.DATABASE_FILE || 'data/nationprofile.db');

export const config = {
  serverRoot,
  port: Number(env.PORT) || 5000,
  databaseFile,
  databaseUrl: `file:${databaseFile.replaceAll('\\', '/')}`,
  restCountriesApiKey: (env.REST_COUNTRIES_API_KEY || '').trim(),
  userAgent: env.USER_AGENT || 'Nationprofile/0.1 (learning project)',
  autoSync: env.AUTO_SYNC !== 'false',
  syncMaxAgeDays: Number(env.SYNC_MAX_AGE_DAYS) || 30,
  isProduction: env.NODE_ENV === 'production',
  clientDist: path.resolve(serverRoot, '../client/dist'),
};
