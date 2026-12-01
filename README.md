# Nationprofile

Search a country, or browse by continent, and see one profile built from several public sources:

| Section | Source | Stored |
| --- | --- | --- |
| Key facts, flag, neighbours, search list | [REST Countries](https://restcountries.com) v5 | SQLite |
| About | [Wikipedia](https://en.wikipedia.org) summary API | SQLite |
| Economy & society | [World Bank](https://data.worldbank.org) indicators (2000 onwards) | SQLite |
| Weather in the capital | [Open-Meteo](https://open-meteo.com) | memory, 15 min |
| Currency | [ExchangeRate-API](https://www.exchangerate-api.com) open access | memory, 1 hour |

React (Vite) in `client/`, Node + Express + Prisma (SQLite) in `server/`. The full design is in [PLAN.html](PLAN.html), and the UI mockups are in [design/](design/).

## Setup

You need Node 24 or newer.

```sh
npm install
cp server/.env.example server/.env
```

Open `server/.env` and set `REST_COUNTRIES_API_KEY`. Get a free key at <https://restcountries.com/sign-up>. The free plan has 1,000 requests a month, and a full sync uses about 3. The other sources need no key.

```sh
npm run dev
```

This starts the API on <http://localhost:5000> and the app on <http://localhost:5173>. On the first start the server creates the database and fills it, which takes a minute or two (most of it is fetching ~250 Wikipedia summaries).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | API and app with auto-reload |
| `npm test` | Server and client tests |
| `npm run build` | Build the app into `client/dist` |
| `npm start` | Production: the API also serves `client/dist` |
| `npm run db:sync` | Refresh countries, World Bank data and Wikipedia summaries now |
| `npm run db:sync -w server -- --only=worldbank` | Refresh one source (`restcountries`, `worldbank`, `wikipedia`) |
| `npm run db:sync -w server -- --missing` | Fetch only the Wikipedia summaries that are still missing |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run db:migrate:dev -w server` | Create a migration after changing `server/prisma/schema.prisma` |

The server refreshes the stored data by itself when the last sync is more than 30 days old (`SYNC_MAX_AGE_DAYS`). Set `AUTO_SYNC=false` to turn that off.

## API

| Endpoint | Returns |
| --- | --- |
| `GET /api/countries?region=&subregion=&sort=name\|population\|area` | Country list, optionally for one continent/region |
| `GET /api/countries/:code` | Full profile for an ISO alpha-3 code; each section is `{ status, source, fetchedAt, data }` or `{ status: "error", error }` |
| `GET /api/continents` | Continents with country counts and subregions |
| `GET /api/status` | Number of countries, whether a sync is running, recent syncs |
| `GET /api/health` | Database check |

If one outside source fails, only its section is marked as an error, and the rest of the profile still loads.

## Deploying

Run `npm run build`, then `npm start` with `NODE_ENV=production`. SQLite needs a persistent disk (a Fly.io or Railway volume, or a Render disk) mounted where `DATABASE_FILE` points, or the database is wiped on every deploy. Run a single instance only. Before going public, put a way to contact you in `USER_AGENT`, because Wikipedia asks API clients to identify themselves.
