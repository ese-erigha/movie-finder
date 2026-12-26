import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorState from 'components/ErrorState';

describe('ErrorState', () => {
  test('when the retry button is clicked, then it calls the retry handler', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="The movie list did not load." onRetry={onRetry} />);
    expect(screen.getByText('Could not load this page')).toBeInTheDocument();
    expect(screen.getByText('The movie list did not load.')).toBeInTheDocument();
    userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
