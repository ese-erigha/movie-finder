import React from 'react';
import { act, render } from '@testing-library/react';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import ScrollToTop from 'components/ScrollToTop';

describe('ScrollToTop', () => {
  test('when the path changes, then the window scrolls to the top', () => {
    window.scrollTo = vi.fn();
    const history = createMemoryHistory();
    history.push('/movies');

    render(
      <Router history={history}>
        <ScrollToTop />
      </Router>,
    );

    (window.scrollTo as jest.Mock).mockClear();
    act(() => {
      history.push('/movie/687163');
    });

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
