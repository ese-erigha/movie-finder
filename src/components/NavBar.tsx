import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import classNames from 'classnames';
import Navbar from 'react-bootstrap/Navbar';
import Search from 'components/SearchForm';
import { getPathsFromCurrentLocation, routeFilters } from 'helper';
import { WEBSITE_NAME } from '../constants';

const HOME_PATH = 'movies';

const getRouteFilterKey = (pathname: string) => {
  const { basePath, param } = getPathsFromCurrentLocation(pathname);
  if (basePath === HOME_PATH) return param || routeFilters[0].key;
  return null;
};

const NavBar = () => {
  const { pathname } = useLocation();
  const routeFilterKey = getRouteFilterKey(pathname);

  return (
    <Navbar fixed="top" className="nav-menu">
      <div className="nav-menu__bar">
        <Navbar.Brand as={Link} to="/">
          {WEBSITE_NAME}
        </Navbar.Brand>
        <nav className="nav-menu__filters" aria-label="Movie categories">
          {routeFilters.map((item) => (
            <Link
              key={item.key}
              to={`/${HOME_PATH}/${item.key}`}
              className={classNames('filter', { active: item.key === routeFilterKey })}
            >
              {item.value}
            </Link>
          ))}
        </nav>
        <Search />
      </div>
    </Navbar>
  );
};
export default NavBar;
