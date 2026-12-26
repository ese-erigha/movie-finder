import axios from 'axios';

// nock needs the Node HTTP adapter. The browser must keep the default XHR adapter.
if (import.meta.env.MODE === 'test') {
  // eslint-disable-next-line global-require
  axios.defaults.adapter = require('axios/lib/adapters/http');
}

export const axiosInstance = axios.create({
  baseURL: '/api',
  params: {
    language: 'en-US',
  },
});
