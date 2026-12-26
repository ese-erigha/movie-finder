vi.mock('config', () => ({
  MOVIE_DB_API_KEY: undefined,
  MOVIE_DB_BASE_URL: undefined,
  useFixtures: true,
}));

// Import after the config mock so the service uses fixture mode.
// eslint-disable-next-line import/first
import {
  getActors,
  getGenres,
  getMovie,
  getMovieImages,
  getMovies,
  getRecommendations,
  searchMovies,
} from 'api/movieService';

describe('movieService fixture mode', () => {
  test('when fixtures are enabled, then getMovies returns fixture titles', async () => {
    const response = await getMovies({ category: 'popular', page: 1 });
    expect(response.results[0].title).toEqual('Dune: Part Two');
  });

  test('when fixtures are enabled, then searchMovies filters by title', async () => {
    const response = await searchMovies({ query: 'oppenheimer', page: 1 });
    expect(response.results[0].title).toEqual('Oppenheimer');
  });

  test('when fixtures are enabled, then getGenres returns fixture genres', async () => {
    const response = await getGenres();
    expect(response.genres?.[0].name).toEqual('Action');
  });

  test('when fixtures are enabled, then getMovie returns the matching title', async () => {
    const movie = await getMovie('872585');
    expect(movie.title).toEqual('Oppenheimer');
  });

  test('when fixtures are enabled, then getActors returns cast members', async () => {
    const response = await getActors('872585');
    expect(response.cast[0].name).toEqual('Cillian Murphy');
  });

  test('when fixtures are enabled, then getMovieImages returns image paths', async () => {
    const response = await getMovieImages('872585');
    expect(response.backdrops[0].file_path).toBeTruthy();
  });

  test('when fixtures are enabled, then getRecommendations returns other movies', async () => {
    const response = await getRecommendations('872585');
    expect(response.results[0].id).not.toEqual(872585);
  });
});
