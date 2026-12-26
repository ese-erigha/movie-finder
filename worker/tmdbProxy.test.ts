import { isAllowedTmdbPath, proxyTmdbRequest } from './tmdbProxy';

describe('isAllowedTmdbPath', () => {
  test('when the path is a movie list route, then it allows the path', () => {
    expect(isAllowedTmdbPath('/movie/popular')).toBe(true);
  });

  test('when the path is an unknown route, then it rejects the path', () => {
    expect(isAllowedTmdbPath('/account')).toBe(false);
  });
});

describe('proxyTmdbRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('when the read token is missing, then it returns a generic error', async () => {
    const response = await proxyTmdbRequest(
      new Request('https://movie-finder.test/api/movie/popular'),
      undefined,
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'The movie service is unavailable' });
  });

  test('when the path is not allowed, then it returns not found', async () => {
    const response = await proxyTmdbRequest(
      new Request('https://movie-finder.test/api/account'),
      'token',
    );

    expect(response.status).toBe(404);
  });

  test('when the path is allowed, then it calls TMDB with a bearer token and no api_key', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ results: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const response = await proxyTmdbRequest(
      new Request('https://movie-finder.test/api/movie/popular?page=2&api_key=leaked'),
      'read-token',
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [upstreamUrl, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(upstreamUrl).toBe('https://api.themoviedb.org/3/movie/popular?page=2');
    expect(init.headers).toEqual({
      Authorization: 'Bearer read-token',
      Accept: 'application/json',
    });
  });
});
