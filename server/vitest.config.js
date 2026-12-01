import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      DATABASE_FILE: 'data/test.db',
      AUTO_SYNC: 'false',
      REST_COUNTRIES_API_KEY: 'test-key',
    },
    globalSetup: './tests/globalSetup.js',
    fileParallelism: false, // the API tests share one SQLite file
  },
});
