import {
  defaultFixtureCast,
  FIXTURE_PAGE_SIZE,
  fixtureCastByMovieId,
  fixtureGenres,
  fixtureMovies,
  getFixtureImages,
  MAX_TMDB_PAGE,
} from 'fixtures/catalog';
import { GenreResponse, ImageResponse, Movie, MoviesResponse, PersonnelResponse } from 'types';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const paginate = (movies: Movie[], page: number): MoviesResponse => {
  const safePage = Math.min(Math.max(page, 1), MAX_TMDB_PAGE);
  const start = (safePage - 1) * FIXTURE_PAGE_SIZE;
  const results = movies.slice(start, start + FIXTURE_PAGE_SIZE);
  return {
    page: safePage,
    results,
    total_results: movies.length,
    total_pages: Math.max(1, Math.ceil(movies.length / FIXTURE_PAGE_SIZE)),
  };
};

const findMovie = (id: string): Movie => {
  const movie = fixtureMovies.find((item) => item.id === Number(id));
  if (!movie) {
    throw new Error('Movie not found');
  }
  return movie;
};

export const getFixtureMovies = async (params: {
  category: string;
  page: number;
}): Promise<MoviesResponse> => {
  await wait(180);
  const movies = fixtureMovies
    .filter((movie) =>
      movie.categories.includes(params.category as typeof movie.categories[number]),
    )
    .sort((a, b) => b.popularity - a.popularity);
  return paginate(movies, params.page);
};

export const searchFixtureMovies = async (params: {
  query: string;
  page: number;
}): Promise<MoviesResponse> => {
  await wait(180);
  const query = params.query.trim().toLowerCase();
  const movies = fixtureMovies.filter((movie) => movie.title.toLowerCase().includes(query));
  return paginate(movies, params.page);
};

export const getFixtureGenres = async (): Promise<GenreResponse> => {
  await wait(80);
  return { genres: fixtureGenres };
};

export const getFixtureMovie = async (id: string): Promise<Movie> => {
  await wait(180);
  return findMovie(id);
};

export const getFixtureActors = async (id: string): Promise<PersonnelResponse> => {
  await wait(120);
  const movie = findMovie(id);
  return {
    id,
    cast: fixtureCastByMovieId[movie.id] ?? defaultFixtureCast,
    crew: [],
  };
};

export const getFixtureMovieImages = async (id: string): Promise<ImageResponse> => {
  await wait(120);
  const movie = findMovie(id);
  const images = getFixtureImages(movie);
  return {
    id,
    backdrops: images,
    posters: images,
  };
};

export const getFixtureRecommendations = async (id: string): Promise<MoviesResponse> => {
  await wait(120);
  const movie = findMovie(id);
  const movies = fixtureMovies
    .filter((item) => item.id !== movie.id)
    .filter((item) => item.genre_ids?.some((genreId) => movie.genre_ids?.includes(genreId)))
    .slice(0, 8);
  return {
    page: 1,
    results: movies,
    total_results: movies.length,
    total_pages: 1,
  };
};
