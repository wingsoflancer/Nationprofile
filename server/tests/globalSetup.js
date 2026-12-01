import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Start every test run with a fresh test database that has all migrations applied. */
export default function setup() {
  for (const suffix of ['', '-journal', '-wal', '-shm']) {
    fs.rmSync(path.join(serverRoot, `data/test.db${suffix}`), { force: true });
  }
  execSync('npx prisma migrate deploy', {
    cwd: serverRoot,
    env: { ...process.env, DATABASE_FILE: 'data/test.db' },
    stdio: 'pipe',
  });
}
