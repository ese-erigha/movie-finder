import React from 'react';
import Image from 'react-bootstrap/Image';
import tmdbLogo from 'assets/img/tmdb_logo.png';

const Footer = () => (
  <footer className="footer">
    <span>© 2026 MFlix. Movie data from TMDB.</span>
    <a
      className="footer__link"
      href="https://github.com/eseerigha/movie-finder"
      rel="noopener noreferrer"
      target="_blank"
    >
      eseerigha
    </a>
    <a
      data-testid="tmdb-link"
      href="https://developers.themoviedb.org/3/getting-started/introduction"
      rel="noopener noreferrer"
      target="_blank"
    >
      <Image data-testid="tmdb-logo" src={tmdbLogo} />
    </a>
  </footer>
);
export default Footer;
