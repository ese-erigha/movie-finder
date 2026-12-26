import { proxyTmdbRequest } from './tmdbProxy';

const worker: ExportedHandler<Env> = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      return proxyTmdbRequest(request, env.TMDB_READ_TOKEN);
    }

    return new Response(null, { status: 404 });
  },
};

export default worker;
