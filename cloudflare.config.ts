import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'movie-finder',
    entrypoint: './worker/index.ts',
    compatibilityDate: '2026-12-26',
    workersDev: true,
    observability: {
      enabled: true,
      traces: { enabled: true },
    },
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
    env: {
      TMDB_READ_TOKEN: bindings.secret(),
    },
  },
});
