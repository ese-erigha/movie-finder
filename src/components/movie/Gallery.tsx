import React from 'react';
import ImageGallery from 'react-image-gallery';
import { MOVIE_DB_IMAGE_URL } from 'api/movieService';
import { Image } from 'types';

import 'react-image-gallery/styles/scss/image-gallery.scss';

const MAX_GALLERY_IMAGES = 12;

type Props = {
  images: Image[];
};

const Gallery = ({ images }: Props) => {
  const imagesForGallery = images.slice(0, MAX_GALLERY_IMAGES).map((image) => ({
    original: `${MOVIE_DB_IMAGE_URL.large}${image.file_path}`,
    thumbnail: `${MOVIE_DB_IMAGE_URL.small}${image.file_path}`,
  }));
  return imagesForGallery.length ? (
    <section className="movie-gallery">
      <h3 className="list-title">Gallery</h3>
      <ImageGallery items={imagesForGallery} />
    </section>
  ) : (
    <></>
  );
};

export default Gallery;
