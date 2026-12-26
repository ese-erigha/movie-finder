import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const isTest = process.env.VITEST === 'true';

export default defineConfig({
  plugins: [
    react(),
    ...(isTest ? [] : [import('@cloudflare/vite-plugin').then((plugin) => plugin.cloudflare())]),
  ],
  define: {
    global: 'globalThis',
  },
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    port: 5173,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      exclude: [
        'src/App.tsx',
        'src/index.tsx',
        'src/reportWebVitals.ts',
        'src/**/*.d.ts',
        'worker/**/*.test.ts',
        'cloudflare.config.ts',
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
