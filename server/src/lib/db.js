import fs from 'node:fs';
import path from 'node:path';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/index.js';
import { config } from '../config.js';

fs.mkdirSync(path.dirname(config.databaseFile), { recursive: true });

// One shared client for the whole server.
export const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: config.databaseUrl }),
});

let initialised = false;

/** Settings that make SQLite behave well for a small web app. */
export async function initDb() {
  if (initialised) return;
  // WAL lets the app keep reading while a sync is writing.
  await prisma.$queryRawUnsafe('PRAGMA journal_mode = WAL');
  await prisma.$queryRawUnsafe('PRAGMA busy_timeout = 5000');
  initialised = true;
}

export async function checkDb() {
  await prisma.$queryRawUnsafe('SELECT 1');
}
