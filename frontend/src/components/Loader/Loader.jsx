import React from 'react';
import './Loader.css';

export const Loader = ({ fullScreen = false, size = 'md', message = '' }) => {
  if (fullScreen) {
    return (
      <div className="loader-overlay animate-fade-in">
        <div className="loader-container">
          <div className="spinner spinner-lg"></div>
          {message && <p className="loader-text">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`loader-inline size-${size}`}>
      <div className={`spinner spinner-${size}`}></div>
      {message && <span className="loader-text">{message}</span>}
    </div>
  );
};

export default Loader;
