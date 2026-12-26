import axios from 'axios';
import * as config from '../config';

// nock needs the Node HTTP adapter. The browser must keep the default XHR adapter.
if (import.meta.env.MODE === 'test') {
  // eslint-disable-next-line global-require
  axios.defaults.adapter = require('axios/lib/adapters/http');
}

export const axiosInstance = axios.create({
  baseURL: config.MOVIE_DB_BASE_URL,
  params: {
    api_key: config.MOVIE_DB_API_KEY,
    language: 'en-US',
  },
});
