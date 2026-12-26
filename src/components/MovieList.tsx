import React from 'react';
import ReactPaginate from 'react-paginate';
import MovieCard from 'components/MovieCard';
import { Genre, Movie } from 'types';
import { capPageCount } from 'helper';

export type Props = {
  movies: Movie[];
  genres: Genre[];
  pageCount: number;
  initialPage: number;
  onPageChange: (data: { selected: number }) => void;
};

const MovieList = (props: Props) => {
  if (props.movies?.length <= 0) return <></>;

  return (
    <>
      <div data-testid="movie-list" className="movie-grid">
        {props.movies.map((movie) => (
          <MovieCard key={`${movie.id}${movie.title}`} movie={movie} genres={props.genres} />
        ))}
      </div>
      <ReactPaginate
        previousLabel="&larr;"
        nextLabel="&rarr;"
        breakLabel="..."
        breakClassName="break-me"
        pageCount={capPageCount(props.pageCount)}
        marginPagesDisplayed={1}
        pageRangeDisplayed={3}
        onPageChange={props.onPageChange}
        disableInitialCallback={true}
        initialPage={props.initialPage}
        forcePage={props.initialPage}
        containerClassName="pagination"
        activeClassName="active"
      />
    </>
  );
};

export default MovieList;
