![Home Page](home.png?raw=true "MFlix")

# MFlix

Live URL: [https://movie-finder.ese-erigha.workers.dev/movies](https://movie-finder.ese-erigha.workers.dev/movies)

MFlix is a movie browser. It uses [The Movie Database API](https://developer.themoviedb.org/docs/getting-started).

The app can:

- Filter movies by category
- Search for a movie
- Show movie details, cast, gallery images, and recommendations

## Architecture

The browser loads a React single-page app. Cloudflare Workers Static Assets serve that app. A Worker handles `/api/*` and calls TMDB.

```
Browser
  -> Cloudflare Worker
    -> /api/*  -> Worker adds TMDB_READ_TOKEN -> TMDB API
    -> other routes -> static assets / index.html
      -> React Router
        -> fixture data or /api
```

- The browser never receives the TMDB key.
- TMDB poster URLs stay public. Those image links do not need the API key.
- The Worker allows only the TMDB paths this app uses.
- A refresh on a client route returns `index.html`.

## Routes

- `/movies/:category?/:page?` shows the home list.
- `/search/:query/:page?` shows search results.
- `/movie/:id` shows movie detail.
- Any other path redirects to `/movies`.

Categories are `popular`, `top_rated`, `upcoming`, and `now_playing`.

## Stack

- React 17
- React Router 5
- TypeScript
- Vite
- Bootstrap 4 and Sass
- Vitest and React Testing Library
- Cloudflare Workers and the `cf` CLI
- Yarn

## Getting started

### Prerequisites

- Node 24
- Yarn

### Install

Clone the repository:

```sh
git clone https://github.com/ese-erigha/movie-finder.git
cd movie-finder
yarn
```

Do not put a TMDB key in a `VITE_` variable. A `VITE_` value ships in the browser bundle.

### Local fixture mode

`.env.development` sets `VITE_USE_FIXTURES=true`. This mode needs no TMDB key.

```sh
yarn start
```

`yarn dev` starts the same Vite server.

### Local live TMDB

Live TMDB needs the Worker proxy and a local secret.

1. Create `.dev.vars` in the repo root.
2. Add this line:

```sh
TMDB_READ_TOKEN=<TMDB read access token>
```

3. Start the Worker dev server with fixtures off:

```sh
VITE_USE_FIXTURES=false yarn cf dev
```

The browser then calls `/api`. The Worker adds `TMDB_READ_TOKEN` and calls TMDB.

Do not commit `.dev.vars`, `.env`, or `.env.var`.

## Scripts

- `yarn start` starts the Vite development server.
- `yarn test` runs the Vitest suite.
- `yarn lint:eslint` runs ESLint.
- `yarn build` builds the Worker and the client, then runs the TypeScript check.
- `yarn preview` serves the production client bundle.
- `yarn cf dev` starts the local Workers runtime.
- `yarn cf deploy` deploys the Worker.

## Deploy

GitHub Actions deploys `develop` to the `movie-finder` Worker.

- A pull request runs lint, tests, the production build, and `cf deploy --prebuilt --dry-run`.
- A pull request does not deploy.
- A push to `develop` deploys.
- The `develop` build sets `VITE_USE_FIXTURES=false`.

CI needs these GitHub repository secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `TMDB_READ_TOKEN`

The deploy step uploads `TMDB_READ_TOKEN` to the Worker with `--secrets-file`.

Credential setup is in [docs/react-vite-cloudflare.md](docs/react-vite-cloudflare.md).

## License

This project uses the MIT License. See [LICENSE](LICENSE).

![Alt text](movie.png?raw=true "MFlix")
