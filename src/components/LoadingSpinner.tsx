import React from 'react';
import Spinner from 'react-bootstrap/Spinner';

const LoadingSpinner = () => (
  <div className="loading-state" role="status">
    <Spinner data-testid="spinner" animation="border" />
    <p>Loading movies</p>
  </div>
);
export default LoadingSpinner;
