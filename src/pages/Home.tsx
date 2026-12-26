import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useLocation, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getMovies, MOVIE_DB_IMAGE_URL } from 'api/movieService';
import { fetchGenres } from 'api/genreService';
import MovieList from 'components/MovieList';
import { capPageCount, getInitialPage, getPathsFromCurrentLocation, routeFilters } from 'helper';
import { FetchParams, MoviesResponse } from 'types';
import LoadingSpinner from 'components/LoadingSpinner';
import ErrorState from 'components/ErrorState';
import { useAppContext } from 'context/AppContextManager';
import { WEBSITE_NAME } from '../constants';

const Home = () => {
  const { genres, setGenres } = useAppContext();
  const [movieResponse, setMovieResponse] = useState<MoviesResponse>();
  const [loadError, setLoadError] = useState(false);
  const routeParams = useParams<Partial<FetchParams>>();
  const history = useHistory();
  const { pathname } = useLocation();
  const page = routeParams.page ? parseInt(routeParams.page, 10) : 1;
  const category = routeParams.category ?? routeFilters[0].key;

  const pageChangeHandler = (data: { selected: number }) => {
    const { basePath, param } = getPathsFromCurrentLocation(pathname);
    history.push(`/${basePath}/${param ?? routeFilters[0].key}/${data.selected + 1}`);
    window.scrollTo(0, 0);
  };

  const fetchData = useCallback(async () => {
    setLoadError(false);
    try {
      const [fetchedGenres, fetchedMovieResponse] = await Promise.all([
        fetchGenres(genres),
        getMovies({
          category,
          page,
        }),
      ]);
      setGenres(fetchedGenres);
      setMovieResponse(fetchedMovieResponse);
    } catch {
      setLoadError(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loadError) {
    return <ErrorState message="The movie list did not load." onRetry={fetchData} />;
  }
  if (!genres?.length || !movieResponse) return <LoadingSpinner />;
  const initialPage = getInitialPage(routeParams.page);
  const route = routeFilters.find((item) => item.key === category);
  const featured = page === 1 ? movieResponse.results[0] : undefined;

  return (
    <>
      <Helmet>
        <title>{`${route!.value} / ${WEBSITE_NAME}`}</title>
      </Helmet>
      {featured && (
        <section
          className="hero"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(7,7,10,.92) 20%, rgba(7,7,10,.35)), url("${MOVIE_DB_IMAGE_URL.large}${featured.backdrop_path}")`,
          }}
        >
          <p className="hero__eyebrow">{route!.value}</p>
          <h1>{featured.title}</h1>
          <p className="hero__overview">{featured.overview}</p>
          <Link className="btn-primary-action" to={`/movie/${featured.id}`}>
            View details
          </Link>
        </section>
      )}
      <div className="section-heading">
        <h2>{route!.value}</h2>
        <p>{movieResponse.total_results} titles</p>
      </div>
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
export default Home;
