import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 30000,
    hookTimeout: 60000,
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false, // Run test files sequentially to share the downloaded binary and avoid lock contention
  },
});
