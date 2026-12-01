import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import { checkDb } from './lib/db.js';
import { countCountries } from './repositories/countries.js';
import { recentRuns } from './repositories/syncRuns.js';
import { continentsRouter, countriesRouter } from './routes/countries.js';
import { isSyncRunning } from './services/sync.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (config.isProduction) app.set('trust proxy', 1); // behind the host's proxy, for the rate limiter

  // Stops anyone using this server to flood the outside APIs.
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false }));

  app.get('/api/health', async (_req, res) => {
    try {
      await checkDb();
      res.json({ status: 'ok' });
    } catch {
      res.status(503).json({ status: 'error', error: 'Database unavailable' });
    }
  });

  // Lets the client explain an empty database ("still filling, try again in a minute").
  app.get('/api/status', async (_req, res) => {
    res.json({
      countries: await countCountries(),
      syncing: isSyncRunning(),
      recentSyncs: await recentRuns(6),
    });
  });

  app.use('/api/countries', countriesRouter);
  app.use('/api/continents', continentsRouter);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // In production the built React app is served from here too.
  if (fs.existsSync(config.clientDist)) {
    app.use(express.static(config.clientDist));
    app.get('/{*path}', (_req, res) => res.sendFile(path.join(config.clientDist, 'index.html')));
  }

  app.use((err, _req, res, _next) => {
    console.error('[server]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  return app;
}
