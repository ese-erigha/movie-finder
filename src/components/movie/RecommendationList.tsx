import React from 'react';
import { Genre, Movie } from 'types';
import MovieCard from 'components/MovieCard';

type Props = {
  movies: Movie[];
  genres: Genre[];
};
const RecommendationList = (props: Props) => {
  const { movies, genres } = props;

  return (
    <section className="movie-recommendations">
      <div className="section-heading">
        <h3 className="list-title">Recommendations</h3>
      </div>
      <div data-testid="movie-list" className="movie-grid movie-grid--compact">
        {movies.map((movie) => (
          <MovieCard genres={genres} movie={movie} key={`m${movie.id}`} />
        ))}
      </div>
    </section>
  );
};

export default RecommendationList;
