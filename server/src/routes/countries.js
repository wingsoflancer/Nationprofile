import { Router } from 'express';
import { listContinents, listCountries, SORT_OPTIONS } from '../repositories/countries.js';
import { getProfile } from '../services/aggregator.js';

export const countriesRouter = Router();

// GET /api/countries?region=Asia&subregion=Eastern%20Asia&sort=population
countriesRouter.get('/', async (req, res) => {
  const { region, subregion, sort = 'name' } = req.query;
  if (!SORT_OPTIONS.includes(sort)) {
    return res.status(400).json({ error: `sort must be one of: ${SORT_OPTIONS.join(', ')}` });
  }
  res.json(await listCountries({ region, subregion, sort }));
});

// GET /api/countries/JPN
countriesRouter.get('/:code', async (req, res) => {
  const { code } = req.params;
  const profile = /^[A-Za-z]{3}$/.test(code) ? await getProfile(code) : null;
  if (!profile) return res.status(404).json({ error: `No country with the code "${code}".` });
  res.json(profile);
});

export const continentsRouter = Router();

// GET /api/continents
continentsRouter.get('/', async (_req, res) => {
  res.json(await listContinents());
});
