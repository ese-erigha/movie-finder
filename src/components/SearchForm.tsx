import React, { ChangeEvent, useEffect, useCallback, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import debounce from 'lodash.debounce';
import { getPathsFromCurrentLocation } from 'helper';
import { SEARCH_PATH } from '../constants';

const Search = (): JSX.Element => {
  const [input, setInput] = useState<string>('');
  const { pathname } = useLocation();
  const { basePath, param } = getPathsFromCurrentLocation(pathname);
  const history = useHistory();

  const navToSearch = (query: string) => {
    let path = `/`;
    if (query.length >= 2) {
      path = `/${SEARCH_PATH}/${query}`;
    }
    history.push(path);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debounceSearch = useCallback(
    debounce((query) => navToSearch(query), 300),
    [],
  );

  const onChangeHandler = (event: ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setInput(query);
    debounceSearch(query);
  };

  useEffect(() => {
    const defaultValue = '';
    const inputValue = basePath === SEARCH_PATH ? param ?? defaultValue : defaultValue;
    setInput(inputValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="searchbar">
      <i className="fa fa-search" aria-hidden="true" />
      <input
        type="text"
        placeholder="Search by movie title"
        value={input}
        onChange={onChangeHandler}
        className="searchbar-input"
        aria-label="Search by movie title"
      />
    </div>
  );
};

export default Search;
