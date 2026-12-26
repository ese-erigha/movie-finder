import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import MovieCard from 'components/MovieCard';
import { MOVIE_DB_IMAGE_URL } from 'api/movieService';
import { genres, movie } from 'fixtures';
import { buildGenreText } from 'helper';

const mockBuildGenreText = buildGenreText as jest.MockedFunction<typeof buildGenreText>;

vi.mock('../../helper', async () => {
  const actual = await vi.importActual<typeof import('../../helper')>('../../helper');
  return {
    ...actual,
    buildGenreText: vi.fn(),
  };
});

describe('MovieCard', () => {
  const runCommonAssertions = () => {
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', `${MOVIE_DB_IMAGE_URL.medium}${movie.poster_path}`);
    expect(img).toHaveAttribute('alt', 'title');
    expect(screen.getByTestId('link')).toBeInTheDocument();
    expect(screen.getByText('title')).toBeInTheDocument();
    expect(mockBuildGenreText).toHaveBeenCalledWith(genres, movie.genre_ids);
  };

  test('should render all component when all values are present', () => {
    mockBuildGenreText.mockReturnValueOnce(genres[0].name);
    render(
      <MemoryRouter>
        <MovieCard movie={movie} genres={genres} />
      </MemoryRouter>,
    );
    runCommonAssertions();
    expect(screen.getByText(`${movie.vote_average}`)).toBeInTheDocument();
    expect(screen.getByTestId('genre')).toBeInTheDocument();
  });

  test('should not render rating component when vote_average is zero', () => {
    mockBuildGenreText.mockReturnValueOnce(genres[0].name);
    const updatedMovie = { ...movie, vote_average: 0 };
    render(
      <MemoryRouter>
        <MovieCard movie={updatedMovie} genres={genres} />
      </MemoryRouter>,
    );
    runCommonAssertions();
    expect(screen.queryByText(`${updatedMovie.vote_average}`)).not.toBeInTheDocument();
    expect(screen.getByTestId('genre')).toBeInTheDocument();
  });

  test('should not render genre component ', () => {
    mockBuildGenreText.mockReturnValueOnce('');
    render(
      <MemoryRouter>
        <MovieCard movie={movie} genres={genres} />
      </MemoryRouter>,
    );
    runCommonAssertions();
    expect(screen.getByText(`${movie.vote_average}`)).toBeInTheDocument();
    expect(screen.queryByTestId('genre')).toBeNull();
  });

  test('when the poster path is missing, then it uses the fallback image', () => {
    mockBuildGenreText.mockReturnValueOnce(genres[0].name);
    render(
      <MemoryRouter>
        <MovieCard movie={{ ...movie, poster_path: '' }} genres={genres} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('img').getAttribute('src')).toContain('noimage');
  });

  test('when the release date is missing, then it omits the year', () => {
    mockBuildGenreText.mockReturnValueOnce('');
    render(
      <MemoryRouter>
        <MovieCard movie={{ ...movie, release_date: '' }} genres={genres} />
      </MemoryRouter>,
    );
    expect(screen.queryByText('2021')).not.toBeInTheDocument();
  });
});
