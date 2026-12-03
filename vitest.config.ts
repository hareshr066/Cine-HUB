import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['packages/*/tests/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@cine-hub/core': path.resolve(__dirname, 'packages/core/src/index.ts'),
      '@cine-hub/api': path.resolve(__dirname, 'packages/api/src/index.ts'),
      '@cine-hub/ui': path.resolve(__dirname, 'packages/ui/src/index.ts'),
    },
  },
});
