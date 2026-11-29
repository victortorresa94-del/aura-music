import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// El ensayo con testers simulados (`npm run testers`): habla con Claude de verdad y gasta.
// Fuera del `npm test` a propósito.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['testers/**/*.ensayo.ts'],
    testTimeout: 15 * 60_000,
    hookTimeout: 60_000,
  },
});
