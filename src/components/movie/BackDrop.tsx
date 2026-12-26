import React from 'react';
import { MOVIE_DB_IMAGE_URL } from 'api/movieService';
import { Movie } from 'types';

const BackDrop = ({ backdrop_path }: Movie) => (
  <div
    data-testid="backdrop"
    className="movie-backdrop"
    style={{
      backgroundImage: `linear-gradient(180deg, rgba(7,7,10,.35), rgba(7,7,10,.96)), url("${
        MOVIE_DB_IMAGE_URL.large + backdrop_path
      }")`,
    }}
  />
);
export default BackDrop;
