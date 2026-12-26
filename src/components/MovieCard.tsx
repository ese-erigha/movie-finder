import React from 'react';
import { Link } from 'react-router-dom';
import { Genre, Movie } from 'types';
import noImage from 'assets/img/noimage.png';
import { MOVIE_DB_IMAGE_URL } from 'api/movieService';
import { buildGenreText, formatVote } from 'helper';

type Props = {
  movie: Movie;
  genres: Genre[];
};

const MovieCard = (props: Props) => {
  const { movie, genres } = props;
  const genreText = buildGenreText(genres, movie?.genre_ids);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '';

  return (
    <article className="movie-card">
      <Link data-testid="link" to={`/movie/${movie.id}`}>
        <div className="movie-card__poster">
          <img
            id="image"
            alt={movie.title}
            className="fadeIn animated"
            src={movie.poster_path ? `${MOVIE_DB_IMAGE_URL.medium}${movie.poster_path}` : noImage}
          />
          {movie.vote_average > 0 && (
            <span className="card-rating">{formatVote(movie.vote_average)}</span>
          )}
        </div>
        <div className="movie-card__body">
          <h3 className="card-title">{movie.title}</h3>
          <p className="movie-card__meta">
            {year}
            {genreText && (
              <span data-testid="genre">
                {year ? ' · ' : ''}
                {genreText}
              </span>
            )}
          </p>
        </div>
      </Link>
    </article>
  );
};
export default MovieCard;
