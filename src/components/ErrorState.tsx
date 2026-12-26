import React from 'react';

type Props = {
  message: string;
  onRetry: () => void;
};

const ErrorState = ({ message, onRetry }: Props) => (
  <div className="status-panel" data-testid="error-state">
    <h1>Could not load this page</h1>
    <p>{message}</p>
    <button type="button" className="btn-primary-action" onClick={onRetry}>
      Try again
    </button>
  </div>
);

export default ErrorState;
