export const MOVIE_DB_API_KEY = import.meta.env.VITE_MOVIE_DB_API_KEY;
export const MOVIE_DB_BASE_URL = import.meta.env.VITE_MOVIE_DB_BASE_URL;

export const useFixtures =
  import.meta.env.VITE_USE_FIXTURES === 'true' ||
  (import.meta.env.MODE !== 'test' && !import.meta.env.VITE_MOVIE_DB_API_KEY);
