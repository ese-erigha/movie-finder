import React from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { act, render, screen, waitFor } from '@testing-library/react';
import { Route, Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import MovieDetail from 'pages/MovieDetail';
import { getActors, getMovie, getMovieImages, getRecommendations } from 'api/movieService';
import { fetchGenres } from 'api/genreService';
import AppContextProvider, { AppContext } from 'context/AppContextManager';
import { genres, imageResponse, movie, moviesResponse, personnelResponse } from 'fixtures';
import { route } from 'routes';

vi.mock('api/genreService');
vi.mock('api/movieService');
vi.mock('components/movie/BackDrop', () => ({
  default: () => <div data-testid="backdrop" />,
}));
vi.mock('components/movie/Description', () => ({
  default: () => <div data-testid="description" />,
}));
vi.mock('components/movie/Cast', () => ({
  default: () => <div data-testid="cast" />,
}));
vi.mock('components/movie/Gallery', () => ({
  default: () => <div data-testid="gallery" />,
}));
vi.mock('components/movie/RecommendationList', () => ({
  default: () => <div data-testid="recommendationList" />,
}));

const mockGetMovie = getMovie as jest.MockedFunction<typeof getMovie>;
const mockGetActors = getActors as jest.MockedFunction<typeof getActors>;
const mockGetMovieImages = getMovieImages as jest.MockedFunction<typeof getMovieImages>;
const mockGetRecommendations = getRecommendations as jest.MockedFunction<typeof getRecommendations>;
const mockFetchGenres = fetchGenres as jest.MockedFunction<typeof fetchGenres>;
const setGenres = vi.fn();

describe('Home', () => {
  beforeEach(() => {
    mockGetMovieImages.mockResolvedValueOnce(imageResponse);
    mockGetActors.mockResolvedValueOnce(personnelResponse);
    mockFetchGenres.mockResolvedValueOnce(genres);
    mockGetMovie.mockResolvedValueOnce(movie);
    mockGetRecommendations.mockResolvedValueOnce(moviesResponse);
  });
  test('should render loading spinner', async () => {
    const history = createMemoryHistory();
    history.push(`/movie/1234567`);
    render(
      <HelmetProvider>
        <AppContext.Provider value={{ genres: [], setGenres }}>
          <Router history={history}>
            <Route path={route.movie}>
              <MovieDetail />
            </Route>
          </Router>
        </AppContext.Provider>
      </HelmetProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('spinner')).toBeInTheDocument());
  });

  test('should render movie detail', async () => {
    const history = createMemoryHistory();
    history.push(`/movie/1234567`);
    act(() => {
      render(
        <HelmetProvider>
          <AppContextProvider>
            <Router history={history}>
              <Route path={route.movie}>
                <MovieDetail />
              </Route>
            </Router>
          </AppContextProvider>
        </HelmetProvider>,
      );
    });
    await waitFor(() => expect(screen.getByTestId('backdrop')).toBeInTheDocument());
    expect(screen.getByTestId('description')).toBeInTheDocument();
    expect(screen.getByTestId('cast')).toBeInTheDocument();
    expect(screen.getByTestId('gallery')).toBeInTheDocument();
    expect(screen.getByTestId('recommendationList')).toBeInTheDocument();
  });

  test('when the movie detail request fails, then it shows the error state', async () => {
    mockGetMovie.mockReset();
    mockGetMovie.mockRejectedValueOnce(new Error('network'));
    const history = createMemoryHistory();
    history.push(`/movie/1234567`);
    render(
      <HelmetProvider>
        <AppContextProvider>
          <Router history={history}>
            <Route path={route.movie}>
              <MovieDetail />
            </Route>
          </Router>
        </AppContextProvider>
      </HelmetProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('error-state')).toBeInTheDocument());
  });
});
