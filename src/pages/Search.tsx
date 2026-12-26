import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import MovieList from 'components/MovieList';
import { useAppContext } from 'context/AppContextManager';
import usePrevious from 'hooks/usePrevious';
import { searchMovies } from 'api/movieService';
import { fetchGenres } from 'api/genreService';
import { MoviesResponse } from 'types';
import LoadingSpinner from 'components/LoadingSpinner';
import ErrorState from 'components/ErrorState';
import { capPageCount, getInitialPage } from 'helper';
import { SEARCH_PATH, WEBSITE_NAME } from '../constants';

type RouteParams = {
  query: string;
  page?: string;
};

const Search = () => {
  const [movieResponse, setMovieResponse] = useState<MoviesResponse>();
  const [loadError, setLoadError] = useState(false);
  const { genres, setGenres } = useAppContext();
  const history = useHistory();
  const { query, page } = useParams<RouteParams>();
  const prevQuery = usePrevious(query);
  const prevPage = usePrevious(page);

  const pageChangeHandler = (data: { selected: number }) => {
    history.push(`/${SEARCH_PATH}/${query}/${data.selected + 1}`);
    window.scrollTo(0, 0);
  };

  const fetchData = useCallback(async () => {
    if (prevQuery !== query || prevPage !== page) {
      setLoadError(false);
      try {
        const pageNumber = page ? parseInt(page, 10) : 1;
        const [fetchedGenres, fetchedMoviesResponse] = await Promise.all([
          fetchGenres(genres),
          searchMovies({
            query,
            page: pageNumber,
          }),
        ]);
        setGenres(fetchedGenres);
        setMovieResponse(fetchedMoviesResponse);
      } catch {
        setLoadError(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, query]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loadError) {
    return <ErrorState message="Search did not load." onRetry={fetchData} />;
  }
  if (!genres?.length || !movieResponse) return <LoadingSpinner />;
  const initialPage = getInitialPage(page);
  const hasResults = Boolean(movieResponse.results?.length);
  const titlePrefix = hasResults ? 'Search' : 'No search';

  return (
    <>
      <Helmet>
        <title>{`${query} / ${WEBSITE_NAME}`}</title>
      </Helmet>
      <div className="section-heading">
        <h1 className="list-title">
          {titlePrefix} results for "{query}"
        </h1>
        {hasResults && <p>{movieResponse.total_results} titles</p>}
      </div>
      {!hasResults && (
        <div className="status-panel">
          <p>Try another title, or return to the popular list.</p>
          <Link className="btn-primary-action" to="/movies/popular">
            Back to popular
          </Link>
        </div>
      )}
      <MovieList
        movies={movieResponse.results}
        genres={genres}
        pageCount={capPageCount(movieResponse.total_pages)}
        initialPage={initialPage}
        onPageChange={pageChangeHandler}
      />
    </>
  );
};
export default Search;
