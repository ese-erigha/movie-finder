import {
  getFixtureActors,
  getFixtureGenres,
  getFixtureMovie,
  getFixtureMovieImages,
  getFixtureMovies,
  getFixtureRecommendations,
  searchFixtureMovies,
} from 'api/fixtureService';

describe('fixtureService', () => {
  test('when the popular category is requested, then it returns a paged movie list', async () => {
    const response = await getFixtureMovies({ category: 'popular', page: 1 });
    expect(response.results.length).toBeGreaterThan(0);
    expect(response.page).toEqual(1);
    expect(response.results[0].title).toBeTruthy();
  });

  test('when a later page is requested, then it returns the next slice of movies', async () => {
    const firstPage = await getFixtureMovies({ category: 'popular', page: 1 });
    const secondPage = await getFixtureMovies({ category: 'popular', page: 2 });
    expect(secondPage.results[0].id).not.toEqual(firstPage.results[0].id);
  });

  test('when the search query matches a title, then it returns that movie', async () => {
    const response = await searchFixtureMovies({ query: 'dune', page: 1 });
    expect(response.results[0].title.toLowerCase()).toContain('dune');
  });

  test('when the search query matches no title, then it returns an empty list', async () => {
    const response = await searchFixtureMovies({ query: 'zzzznotamovie123', page: 1 });
    expect(response.results).toEqual([]);
  });

  test('when genres are requested, then it returns the fixture genre list', async () => {
    const response = await getFixtureGenres();
    expect(response.genres?.length).toBeGreaterThan(0);
  });

  test('when a known movie id is requested, then it returns that movie', async () => {
    const movie = await getFixtureMovie('693134');
    expect(movie.title).toEqual('Dune: Part Two');
  });

  test('when an unknown movie id is requested, then it throws an error', async () => {
    await expect(getFixtureMovie('1')).rejects.toThrow('Movie not found');
  });

  test('when cast is requested for a known movie, then it returns actors', async () => {
    const response = await getFixtureActors('693134');
    expect(response.cast.length).toBeGreaterThan(0);
  });

  test('when cast is requested for a movie without a custom cast, then it returns the default cast', async () => {
    const response = await getFixtureActors('27205');
    expect(response.cast[0].name).toEqual('Lead Actor');
  });

  test('when images are requested for a known movie, then it returns backdrops', async () => {
    const response = await getFixtureMovieImages('693134');
    expect(response.backdrops.length).toBeGreaterThan(0);
  });

  test('when recommendations are requested, then it returns other movies', async () => {
    const response = await getFixtureRecommendations('693134');
    expect(response.results.find((movie) => movie.id === 693134)).toBeUndefined();
    expect(response.results.length).toBeGreaterThan(0);
  });
});
