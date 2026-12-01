import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The Node server runs on 5000; the browser only ever talks to /api here.
    proxy: { '/api': 'http://localhost:5000' },
  },
  test: { environment: 'node' },
});
