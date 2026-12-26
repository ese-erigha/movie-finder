import { axiosInstance } from 'api/httpClient';

describe('axiosInstance', () => {
  test('when the client starts, then it calls the Worker API without a TMDB key', () => {
    expect(axiosInstance.defaults.baseURL).toEqual('/api');
    expect(axiosInstance.defaults.params.api_key).toBeUndefined();
    expect(axiosInstance.defaults.params.language).toEqual('en-US');
  });
});
