const TMDB_ORIGIN = 'https://api.themoviedb.org/3';

const ALLOWED_PATHS = [
  /^\/movie\/(popular|upcoming|top_rated|now_playing)$/,
  /^\/movie\/\d+$/,
  /^\/movie\/\d+\/(credits|images|recommendations)$/,
  /^\/search\/movie$/,
  /^\/genre\/movie\/list$/,
];

export const isAllowedTmdbPath = (pathname: string): boolean =>
  ALLOWED_PATHS.some((pattern) => pattern.test(pathname));

const jsonError = (status: number, message: string): Response =>
  new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'content-type': 'application/json' },
  });

export const proxyTmdbRequest = async (
  request: Request,
  readToken: string | undefined,
): Promise<Response> => {
  if (request.method !== 'GET') {
    return jsonError(405, 'Method not allowed');
  }

  if (!readToken) {
    return jsonError(500, 'The movie service is unavailable');
  }

  const url = new URL(request.url);
  const tmdbPath = url.pathname.replace(/^\/api/, '') || '/';

  if (!isAllowedTmdbPath(tmdbPath)) {
    return jsonError(404, 'Not found');
  }

  const upstream = new URL(`${TMDB_ORIGIN}${tmdbPath}`);
  url.searchParams.forEach((value, key) => {
    if (key !== 'api_key') {
      upstream.searchParams.set(key, value);
    }
  });

  try {
    const response = await fetch(upstream.toString(), {
      headers: {
        Authorization: `Bearer ${readToken}`,
        Accept: 'application/json',
      },
    });

    return new Response(response.body, {
      status: response.status,
      headers: { 'content-type': 'application/json' },
    });
  } catch {
    return jsonError(502, 'The movie service is unavailable');
  }
};
