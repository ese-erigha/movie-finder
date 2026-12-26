import React from 'react';
import { MOVIE_DB_IMAGE_URL } from 'api/movieService';
import { Movie } from 'types';
import { formatVote, getReleaseYear } from 'helper';

const Description = (movie: Movie) => {
  const getDurationStr = (mins: number) => {
    const hr = Math.floor(mins / 60);
    const m = mins % 60;
    const min = m < 10 ? `0${m}` : m;
    return `${hr}h ${min}m`;
  };

  const getReleaseDateStr = (str: string) => {
    const [year, month, day] = str.split('-').map((part) => parseInt(part, 10));
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const releaseDate = getReleaseDateStr(movie.release_date);
  const duration = getDurationStr(movie.runtime);
  const budget = movie.budget.toLocaleString();
  return (
    <section className="movie">
      <img
        alt={`${movie.title}`}
        src={`${MOVIE_DB_IMAGE_URL.medium}${movie.poster_path}`}
        className="movie__img"
      />
      <div className="movie__info">
        <p className="hero__eyebrow">{getReleaseYear(movie.release_date)}</p>
        <h1>{movie.title}</h1>
        {movie.tagline && <h6 className="movie__tagline">{movie.tagline}</h6>}
        <div title="Rating" className="movie__rating">
          {formatVote(movie.vote_average)}
        </div>
        <p className="movie__overview">{movie.overview}</p>
        {movie.genres.length > 0 && (
          <div data-testid="genre-list" className="movie__genres">
            <span>Genres:</span>
            {movie.genres.map((genre) => (
              <span className="genre-chip" key={`${genre.name}`}>
                {genre.name}
              </span>
            ))}
          </div>
        )}
        <div className="movie__stat">
          <div>Release date: {releaseDate}</div>
          <div>Duration: {duration}</div>
          <div>Budget: ${budget}</div>
        </div>
      </div>
    </section>
  );
};
export default Description;
