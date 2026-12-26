# React, Vite, and Cloudflare migration plan

This document is the plan for the `develop` branch. It converts the current local MFlix app from Create React App to React with Vite. It then prepares a GitHub Action that deploys `develop` to Cloudflare Workers.

Do not start the Cloudflare deploy until the Vite app builds and the current screens still work on local fixture data.

## Goal

- Keep the current local UI, routes, fixture data, and tests.
- Replace Create React App, `react-scripts`, and `rescripts` with Vite.
- Deploy the built SPA to Cloudflare Workers Static Assets.
- Add a Worker API that calls TMDB and keeps the TMDB key off the client.
- Run that deploy from GitHub Actions on pushes to `develop`.
- Authenticate CI with a Cloudflare API token and account ID.

## Current state

The local app is a client-side React SPA on Vite.

- React 17, React Router 5, TypeScript 5.7, Bootstrap 4, Sass, and Vite.
- Absolute imports from `src`, for example `components/NavBar`.
- Environment values use the `VITE_` prefix.
- Local development uses fixture data when `VITE_USE_FIXTURES=true`.
- `.env.development` sets `VITE_USE_FIXTURES=true`. That file has no secret.
- The client still has a `VITE_MOVIE_DB_API_KEY` path for live TMDB. Do not set that value.
- Any `VITE_` value ships in the browser bundle. A visitor can read that key.
- The live production site today is Netlify. This plan moves the next deploy target to Cloudflare.
- The repo uses Yarn and `yarn.lock`.
- Tests run with Vitest.
- There is no Wrangler file and no `cloudflare.config.ts` yet.

### Branch state

- `develop` holds the Vite app, the current UI, and fixture mode.
- Push `develop` to GitHub before CI can deploy it.
- Do not commit `.env` files that contain secrets.
- Do not paste Cloudflare tokens, account IDs, or TMDB keys into chat, commits, or workflow files.

### Current routes

- `/movies/:category?/:page?` shows the home list.
- `/search/:query/:page?` shows search results.
- `/movie/:id` shows movie detail.
- Any other path redirects to `/movies`.

Cloudflare must serve `index.html` for these client routes. A missing SPA fallback returns 404 on refresh.

## Target architecture

Use a React SPA on Vite. Host the built files on Cloudflare Workers Static Assets. Add a Worker API that holds the TMDB key.

```
Browser
  -> Cloudflare Worker
    -> /api/*  -> Worker adds TMDB secret -> TMDB API
    -> other routes -> static assets / index.html
      -> React Router
        -> fixture data or /api
```

- Keep the first Vite cut on React 17 and React Router 5.
- The Worker serves the SPA and proxies TMDB.
- The browser never receives the TMDB key.
- TMDB poster URLs stay public. Those image links do not need the API key.
- Use `cf` for Cloudflare project setup, local Workers preview, and CI deploy.
- This repo has no Wrangler config today, so do not add Wrangler unless `cf init` requires a later change.
- Set `run_worker_first` for `/api/*` so API calls reach the Worker.

Cloudflare currently recommends Workers Static Assets for new SPA deploys. Pages is not the target for this new setup.

## Phase 1: commit the current local app

Phase 1 is complete when `develop` contains the Vite app, the current UI, and fixture mode.

- Keep `main` unchanged until the Cloudflare deploy is ready.
- Do not commit `.env` files that contain secrets.

Success check: `origin/develop` contains the Vite app and fixture mode.

## Phase 2: convert Create React App to Vite

Keep application behavior the same. Change the toolchain around it.

### Packages to add

- `vite`
- `@vitejs/plugin-react`
- `vitest`
- `jsdom`
- `@testing-library/jest-dom` can stay
- `sass` stays

### Packages to remove after the Vite app works

- `react-scripts`
- `@rescripts/cli`
- `@rescripts/rescript-use-babel-config`
- `@rescripts/rescript-use-eslint-config`
- `babel-eslint`
- `babel-plugin-react-remove-properties`
- `eslint-config-react-app` if ESLint moves to a Vite-friendly config

Keep Yarn. Do not switch the repo to npm.

### Files to add

- `index.html` at the repo root. Vite reads this file, not `public/index.html`.
- `vite.config.ts`
- `src/vite-env.d.ts`
- `vitest` config, either in `vite.config.ts` or `vitest.config.ts`

### Files to change

- `package.json` scripts
- `tsconfig.json`
- `src/index.tsx`
- `src/config.ts`
- `src/api/httpClient.ts`
- `src/assets/scss/_bootstrap.scss`
- `.gitignore`
- test files that depend on CRA or Jest globals

### Files to remove after the Vite app works

- `public/index.html`
- `.rescriptsrc.js`
- `.babelrc.js`
- `src/react-app-env.d.ts`

Keep `public/` for static files such as `favicon.ico`, `manifest.json`, and logos. Vite copies `public/` to the build output.

### HTML move

Move the current `public/index.html` content to root `index.html`.

- Replace `%PUBLIC_URL%/favicon.ico` with `/favicon.ico`.
- Keep the Font Awesome kit script.
- Keep the Google Fonts links.
- Add `<script type="module" src="/src/index.tsx"></script>`.
- Keep `<div id="root"></div>`.

### Entry file

Keep React 17 in the first cut.

- `src/index.tsx` can keep `ReactDOM.render`.
- Import `./index.css` or the current `assets/scss/custom.scss` from the entry file.
- `src/App.tsx` already imports `assets/scss/custom.scss`. Keep that import.

A later change can move to `createRoot` after a React 18 upgrade. That upgrade is out of scope for the first Vite cut.

### Absolute imports

CRA uses `baseUrl: src`. Vite does not.

Add a Vite alias for each current top-level `src` folder:

- `api`
- `assets`
- `components`
- `context`
- `helper`
- `hoc`
- `hooks`
- `pages`
- `routes`
- `types`
- `fixtures`

Also keep `baseUrl: src` in `tsconfig.json` so the editor still resolves those imports.

### Sass and Bootstrap

Current Sass files import Bootstrap with a tilde:

```
@import '~bootstrap/scss/functions';
```

Vite does not use the CRA tilde form. Change those imports to:

```
@import 'bootstrap/scss/functions';
```

Keep `sass` as the compiler. Do not restore `node-sass`.

### Environment variables

Vite exposes only variables that start with `VITE_`. Those values are public in the browser bundle.

Rename the public client values:

- `REACT_APP_USE_FIXTURES` to `VITE_USE_FIXTURES`
- `REACT_APP_MOVIE_DB_BASE_URL` can go away after the Worker proxy exists. The browser will call `/api`, not TMDB.

Do not create `VITE_MOVIE_DB_API_KEY`. Do not keep `REACT_APP_MOVIE_DB_API_KEY` in client code.

Store the TMDB key only as a Worker secret named `TMDB_API_KEY` or `TMDB_READ_TOKEN`.

Read client values with `import.meta.env`, not `process.env`.

Update `src/config.ts`:

- `useFixtures` is true when `VITE_USE_FIXTURES === 'true'`.
- Keep the test rule: fixture mode stays off during unit tests unless a test sets it.
- Local `.env.development` should set `VITE_USE_FIXTURES=true`.
- Remove the client TMDB key from `src/config.ts`.

`src/api/httpClient.ts` still needs a test-only Axios adapter for `nock`. In Vitest, use `import.meta.env.MODE === 'test'` or `process.env.NODE_ENV === 'test'` if Vitest still sets `NODE_ENV`.

When fixture mode is off, `src/api/httpClient.ts` must call the Worker `/api` routes. It must not call `https://api.themoviedb.org` from the browser.

### Scripts

Replace the CRA scripts with:

```
dev: vite
build: tsc --noEmit && vite build
preview: vite preview
test: vitest run
coverage: vitest run --coverage
```

Local start becomes `yarn dev`. The current CRA server on port 3000 goes away. Vite defaults to port 5173.

### TypeScript

- Set `moduleResolution` to `bundler` or keep `node` if the first cut still typechecks.
- Add `vite/client` to `compilerOptions.types` or to `src/vite-env.d.ts`.
- Keep `jsx: react-jsx`.
- Keep `strict: true`.
- Raise `target` from `es5` to `esnext` or `ES2020`. Vite does not need ES5 output for this app.

### Tests

The suite uses Vitest.

- Keep Testing Library.
- Keep the current test names and cases.
- Replace `jest.mock` with `vi.mock` where needed.
- Replace `jest.fn` with `vi.fn`.
- Keep snapshot tests for the footer, or replace the snapshot with explicit assertions.
- Keep the 80 percent coverage thresholds if Vitest coverage can enforce them.
- `nock` tests for Axios must still pass.

Do not rewrite product tests unless the runner requires it.

### What must stay the same

- Home, search, empty search, and movie detail.
- Fixture catalog and fixture service.
- Current visual design.
- Client routes.
- TMDB image URLs.
- Footer GitHub link.

### Vite success checks

- `yarn dev` starts on a current Node LTS release, including Node 24.
- `/movies` shows fixture posters with no TMDB key.
- Search for `dune` returns Dune titles.
- `/movie/872585` shows Oppenheimer.
- Refresh on `/movie/872585` still loads the detail page.
- `yarn test` passes.
- `yarn build` writes a production bundle.

## Phase 3: add Cloudflare Workers hosting and the TMDB proxy

Do this only after Phase 2 succeeds.

This app is a React SPA. Cloudflare must return `index.html` for client routes. The same Worker must also hide the TMDB key.

### Why the Worker proxy is required

The current client sends the TMDB key to the browser. That is not safe for a live TMDB deploy.

- A `VITE_` key is visible in the built JavaScript.
- An `api_key` query parameter is visible in the network panel.
- Minifying the bundle does not hide the key.

A fixture-only deploy does not call TMDB, so it does not need the key. Any deploy that loads live TMDB data must use the Worker proxy.

### Worker API routes

Keep the current movie service paths. Point them at the Worker, not at TMDB.

- `GET /api/movie/:category?page=`
- `GET /api/search/movie?query=&page=`
- `GET /api/genre/movie/list`
- `GET /api/movie/:id`
- `GET /api/movie/:id/credits`
- `GET /api/movie/:id/images`
- `GET /api/movie/:id/recommendations`

The Worker should:

- Read the TMDB secret from the Worker environment.
- Allow only the paths above.
- Reject any other upstream URL.
- Add the TMDB credential on the server.
- Prefer the TMDB read access token in an `Authorization: Bearer` header.
- Return the TMDB JSON the UI already expects.
- Return a generic error if TMDB fails. Do not return the secret or the raw upstream auth error.

Add the Worker entry at `worker/index.ts` after `cf init` creates the Cloudflare project files. Follow the React and Vite Workers guide for the Worker entry and TypeScript config.

### Client change for live TMDB

- Change `src/api/httpClient.ts` so `baseURL` is `/api` when fixture mode is off.
- Remove `api_key` from the Axios default params.
- Keep fixture mode for local UI work with no TMDB key.
- Keep TMDB image URLs on `https://image.tmdb.org/t/p/`.

### Local Worker secret

- Put the TMDB secret in `.dev.vars` or `.env` for local Worker runs.
- Do not commit those files.
- Add `.dev.vars*` to `.gitignore`.
- Confirm `cf workers secrets --help` before the first secret command.

### Local Cloudflare setup

1. Install a current `cf` CLI. `cf` needs Node 22.18 or later.
2. Sign in with `cf auth login` on your machine.
3. From the repo root, run `cf init .`.
4. Review the detected React and Vite settings.
5. Confirm SPA fallback is on. `cf init` should set `notFoundHandling` to `single-page-application` in `cloudflare.config.ts`.
6. Add the Worker entry and set `/api/*` to run the Worker first.
7. Commit `cloudflare.config.ts` and the Worker source.
8. Add `.cloudflare` output and local secret files to `.gitignore` if `cf init` does not do that.

Do not run `cf init` for the first time in CI. CI automatic configuration can edit files without review.

### Local Cloudflare checks

- `yarn cf dev` or `cf dev` serves the Vite app through the Workers runtime.
- Open `/movies`, `/search/dune`, and `/movie/872585`.
- Refresh each route.
- With fixtures off, confirm the browser calls `/api/...` and does not call `api.themoviedb.org`.
- Confirm the TMDB key is absent from the built JavaScript.
- `cf build` succeeds.
- `cf deploy --dry-run` succeeds with no upload.

### Worker name and URL

- Use a Worker name such as `mflix` or `movie-finder`.
- The first deploy prints a `workers.dev` URL.
- A custom domain is optional and out of scope for the first deploy.

### Fixture data on the deployed develop site

The current local app uses fixtures so it can run with no TMDB key.

For the first `develop` deploy, keep fixture mode on:

- Set `VITE_USE_FIXTURES=true` in the Cloudflare build environment.
- Do not put a TMDB key in the client bundle.

A later live deploy can turn fixtures off. That live deploy must use the Worker proxy and a Worker secret. Do not set a client TMDB key.

## Phase 4: GitHub Action on develop

Add `.github/workflows/deploy-develop.yml` after the Vite app and `cloudflare.config.ts` exist.

The workflow should:

- Run on pull requests and on pushes to `develop`.
- Install Node 24.
- Install Yarn dependencies from `yarn.lock`.
- Run lint, tests, and the production build.
- Run a Cloudflare dry run on every pull request.
- Deploy only on a push to `develop`.
- Pass secrets only to the deploy step.

Example workflow:

```yaml
name: Deploy develop

on:
  pull_request:
  push:
    branches: [develop]

jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      CF_SEND_TELEMETRY: "false"
      VITE_USE_FIXTURES: "true"
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: yarn
      - run: yarn install --frozen-lockfile
      - run: yarn lint:eslint
      - run: yarn test
      - run: yarn cf build
      - run: yarn cf deploy --prebuilt --dry-run
      - if: github.event_name == 'push'
        run: |
          if [ -z "$TMDB_READ_TOKEN" ]; then
            echo "Set the TMDB_READ_TOKEN GitHub secret before deploy."
            exit 1
          fi
          printf 'TMDB_READ_TOKEN=$TMDB_READ_TOKEN\n' > "$RUNNER_TEMP/worker-secrets.env"
          yarn cf deploy --prebuilt --secrets-file "$RUNNER_TEMP/worker-secrets.env"
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          TMDB_READ_TOKEN: ${{ secrets.TMDB_READ_TOKEN }}
```

Pin `cf` as a development dependency so CI uses the repo version.

If the committed lockfile or `cf` scripts differ after `cf init`, update this workflow to match the generated scripts. Do not invent command names that the installed `cf` version does not support. Check `cf deploy --help` at implementation time.

## Credential setup before Cloudflare deploy

Do these steps on your machine and in the Cloudflare, GitHub, and TMDB sites. Do not paste token values into chat, commits, or workflow files.

The first `develop` deploy can stay on fixture data. You still need the Cloudflare CLI login, API token, account ID, and GitHub secrets before CI can deploy. Create the TMDB key now so the later live Worker proxy can use it.

### 1. Install the Cloudflare CLI

`cf` is the Cloudflare CLI. The package also installs a `cloudflare` command. Use `cloudflare` if another tool named `cf` is already on your `PATH`.

`cf` needs Node 22.18 or later. This repo already uses Node 24.

Install `cf` globally:

```sh
npm install --global cf
```

Yarn also works:

```sh
yarn global add cf
```

Confirm the install:

```sh
cf --version
```

Update a later install with:

```sh
cf self-update
```

A project can also add `cf` as a development dependency after `cf init`. CI should use that pinned copy.

### 2. Sign in to Cloudflare on the CLI

Local `cf` commands use a browser login. CI does not use this login. CI uses an API token.

Start the sign-in flow:

```sh
cf auth login
```

`cf` prints a link and a one-time code. It opens the link in your browser. Approve the request. That approval gives `cf` access to your Cloudflare account.

Confirm that you are signed in:

```sh
cf auth whoami
```

The output shows the signed-in user and the accounts that login can access. Do not copy that output into the repo.

Other useful auth commands:

```sh
cf auth login --no-browser
cf auth login --force
cf auth logout
cf auth list
```

- Use `--no-browser` on a remote machine, over SSH, or in a container. Approve the printed link from a browser on another device.
- Use `--force` to sign in again.
- Use `cf auth logout` to remove the stored login.

`cf` keeps its own credentials. It does not reuse a Wrangler login. Sign in with `cf auth login` even if you already used `wrangler login`.

`cf` does not support the Global API Key.

Do not run `cf auth login` in GitHub Actions. CI has no browser. Set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` instead.

### 3. Copy the Cloudflare account ID

The account ID selects the Cloudflare account. It is not a secret in the same way as an API token. Still keep it out of the repo and put it in GitHub secrets for CI.

Copy the account ID from the dashboard:

1. Open [Cloudflare Account home](https://dash.cloudflare.com/).
2. Select Search, or press `CMD + K` on macOS.
3. Enter `Copy account ID`.
4. Select the result to copy the value.

You can also copy it from Workers:

1. Open [Workers and Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
2. Find the Account Details section.
3. Select the copy button next to Account ID.

After `cf auth login`, this command also prints the account ID:

```sh
cf auth whoami
```

Copy the `id` value from the `accounts` list. If more than one account appears, copy the account that will host this app.

A zone ID is not required for the first `workers.dev` deploy. Add a zone ID later only if the Action must change DNS or a custom domain.

Store the copied value in GitHub as `CLOUDFLARE_ACCOUNT_ID`.

### 4. Create the Cloudflare API token

CI cannot use `cf auth login`. Create a token that can deploy this Worker.

Cloudflare documents this path for GitHub Actions:

1. Open the [Account API tokens](https://dash.cloudflare.com/?to=/:account/api-tokens) page.
2. Select Create Token.
3. Under Permission policies, open the Custom dropdown.
4. Select Edit Cloudflare Workers.
5. Set the token name to a value such as `movie-finder-develop-deploy`.
6. Limit Account Resources to the one account that will host this app.
7. Leave zone access unused for the first `workers.dev` deploy.
8. Select Continue to summary.
9. Review the summary.
10. Select Create Token.
11. Copy the token now. Cloudflare shows the secret once.

User tokens are also valid. To create a user token:

1. Open the profile icon in the top-right corner.
2. Open Settings.
3. Open User settings, then API credentials, then API tokens.
4. Select Create token.
5. Start from scratch, or use a Workers template if the dashboard shows one.
6. Grant the Workers permissions below.
7. Limit the token to the one account that will host this app.
8. Create the token and copy it once.

Required access for this repo:

- For the first deploy of a new Worker, the token needs Admin at the Workers product scope. CI must create the Worker.
- After the Worker exists, a later token can use Editor scoped to that Worker.
- In the older permission names, Workers Scripts Write is the deploy permission. Use the Edit Cloudflare Workers template unless the dashboard asks for the older names.
- Do not grant DNS, billing, or unrelated product permissions for the first deploy.

Test the token without printing it in a commit:

```sh
curl "https://api.cloudflare.com/client/v4/user/tokens/verify" \
  --header "Authorization: Bearer <API_TOKEN>"
```

A valid token returns `"status": "active"`. Replace `<API_TOKEN>` only in your own terminal. Do not save that command with the real token in a file in this repo.

Store the copied token in GitHub as `CLOUDFLARE_API_TOKEN`.

### 5. Add the Cloudflare values to GitHub secrets

Add the CI values as repository secrets. Do not add them as plain workflow text.

Dashboard steps:

1. Open [the movie-finder repo](https://github.com/ese-erigha/movie-finder).
2. Open Settings. If Settings is hidden, open the repository menu, then Settings.
3. In the Security and quality section of the sidebar, open Secrets and variables.
4. Open Actions.
5. Open the Secrets tab.
6. Select New repository secret.
7. Set Name to `CLOUDFLARE_API_TOKEN`.
8. Paste the API token into Secret.
9. Select Add secret.
10. Select New repository secret again.
11. Set Name to `CLOUDFLARE_ACCOUNT_ID`.
12. Paste the account ID into Secret.
13. Select Add secret.
14. Select New repository secret again.
15. Set Name to `TMDB_READ_TOKEN`.
16. Paste the TMDB read access token into Secret.
17. Select Add secret.

GitHub CLI steps, from the repo root:

```sh
gh secret set CLOUDFLARE_API_TOKEN
gh secret set CLOUDFLARE_ACCOUNT_ID
gh secret set TMDB_READ_TOKEN
gh secret list
```

`gh secret set` prompts for the value. Paste the value at the prompt. Do not pass the value on the command line.

Confirm that `gh secret list` shows all three names. The list does not show the secret values.

The workflow reads the secrets only in the deploy step:

```yaml
env:
  CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
  CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
  TMDB_READ_TOKEN: ${{ secrets.TMDB_READ_TOKEN }}
```

Pull requests from forks cannot read GitHub secrets. The dry-run step must work without them.

Do not store the TMDB key as a GitHub Actions client env value. The deploy step may read `TMDB_READ_TOKEN` only to write a secrets file for `cf deploy --secrets-file`.

### 6. Create the TMDB API key and read access token

TMDB issues two values on the same API settings page:

- The API Key. Version 3 can send this as the `api_key` query parameter.
- The API Read Access Token. This is the Bearer token. Prefer this value for the Worker.

Use a desktop browser. TMDB says the API registration pages are not optimized for mobile.

Create or open a TMDB account:

1. Open [TMDB signup](https://www.themoviedb.org/signup) if you have no account.
2. Open [TMDB login](https://www.themoviedb.org/login) if you already have an account.
3. Sign in.

Request the API key:

1. Open [TMDB account settings](https://www.themoviedb.org/settings/profile).
2. In the left sidebar, select API.
3. You can also open [TMDB API settings](https://www.themoviedb.org/settings/api) after login.
4. If TMDB asks you to request a key, select that request link.
5. Accept the API terms of use.
6. Choose Developer for this non-commercial app, unless TMDB support tells you to choose another type.
7. Enter the application name, for example `MFlix`.
8. Enter the application URL. Use the future `workers.dev` URL if you have it. A placeholder URL is acceptable until the first deploy prints the real URL.
9. Enter a short application summary.
10. Enter your name and contact details.
11. Submit the form.

Copy the credentials:

1. Return to [TMDB API settings](https://www.themoviedb.org/settings/api).
2. Copy the API Key.
3. Copy the API Read Access Token.

Keep both values in a password manager. Do not put either value in `.env.development`, `src/config.ts`, a `VITE_` variable, or a GitHub client env value.

The first fixture deploy does not call TMDB. The Worker still requires `TMDB_READ_TOKEN` at deploy time because `cloudflare.config.ts` declares that secret.

A new Worker cannot receive a secret in advance. The first deploy must pass the secret with `--secrets-file`. Store `TMDB_READ_TOKEN` as a GitHub secret so CI can upload it during that first deploy.

When the Worker already exists, you can also rotate the secret:

1. Recheck `cf workers secrets --help`.
2. Run `cf workers secrets update TMDB_READ_TOKEN --worker <WORKER_NAME>` if you use the read access token.
3. Or run `cf workers secrets update TMDB_API_KEY --worker <WORKER_NAME>` if you use the API key.
4. Enter the value in the prompt. Do not pass the value on the command line.
5. You can also add the secret in the Cloudflare dashboard under the Worker settings.

The Worker should send the read access token as `Authorization: Bearer <token>`. The browser must never receive either TMDB value.

## Configuration checklist

Before the first `develop` deploy, confirm all of these items:

- `develop` contains the Vite app and `cloudflare.config.ts`.
- `yarn build` succeeds on Node 24.
- SPA fallback is set to `single-page-application`.
- `VITE_USE_FIXTURES=true` for the first develop deploy.
- No `VITE_MOVIE_DB_API_KEY` or `REACT_APP_MOVIE_DB_API_KEY` exists in client code.
- `/api/*` runs the Worker first.
- `cf auth whoami` succeeds on the machine that runs `cf init`.
- GitHub secrets exist for the API token, account ID, and TMDB read token.
- The TMDB key is a Worker secret, not a client env value.
- The workflow deploys only on push to `develop`.
- `.gitignore` excludes local Cloudflare output and secret files.
- No API token or TMDB key is present in the repo.

## Verification after deploy

- Open the `workers.dev` URL.
- Confirm `/movies` loads fixture posters.
- Open a movie card and refresh the detail URL.
- Search for `dune`.
- Search for a title that does not exist.
- Confirm the GitHub footer link still opens the repo.
- Confirm the Action log shows a successful `cf deploy --prebuilt`.
- Search the built JavaScript for the TMDB key. The key must be absent.
- With fixtures off, confirm browser requests go to `/api` and do not include `api_key`.

## Risks

- A missing SPA fallback will 404 on refresh.
- A client TMDB key is public in the built JavaScript.
- A Worker proxy that forwards any URL becomes an open proxy. Allow only the TMDB paths this app uses.
- A live TMDB deploy without the Worker secret will fail or tempt a client key. Do not add a client key as a fallback.
- The first CI deploy can fail if the token cannot create a Worker.
- The first CI deploy fails if `TMDB_READ_TOKEN` is missing from GitHub secrets or from `--secrets-file`.
- Recheck `cf deploy --help` when the Action is written.
- `src/config.ts` still reads `VITE_MOVIE_DB_API_KEY`. Remove that client path before any live TMDB deploy.

## Out of scope for the first pass

- React 18 or React 19 upgrade.
- React Router 6 or 7 upgrade.
- Custom domain and DNS.
- Production deploy from `main`.
- Preview deploys for every pull request.
- Rate limiting and response caching on the Worker. Add those after the proxy works.

## Suggested implementation order

1. Keep the Vite app and fixture mode on `develop`.
2. Sign in with `cf auth login`.
3. Copy the Cloudflare account ID.
4. Create the Cloudflare API token.
5. Add `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `TMDB_READ_TOKEN` to GitHub secrets.
6. Create the TMDB API key and read access token. Store them outside the repo.
7. Run `cf init .` and add the TMDB Worker proxy.
8. Point the client API at `/api` and remove the client TMDB key.
9. Pass `TMDB_READ_TOKEN` to the first deploy with `--secrets-file`.
10. Add the `develop` GitHub Action.
11. Push `develop` and confirm the Cloudflare URL.

## Source notes

These Cloudflare pages were the source for the hosting and CI sections:

- React and Vite Workers guide: `https://developers.cloudflare.com/workers/framework-guides/web-apps/react/`
- SPA routing: `https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/`
- `cf` in CI: `https://developers.cloudflare.com/cf/ci/`
- `cf` sign-in: `https://developers.cloudflare.com/cf/get-started/`
- Create API token: `https://developers.cloudflare.com/fundamentals/api/get-started/create-token/`
- Account ID: `https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/`
- Workers GitHub Actions token: `https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/`
- Workers roles and API tokens: `https://developers.cloudflare.com/workers/authorization/`
- GitHub Actions secrets: `https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets`
- Worker secrets: `https://developers.cloudflare.com/workers/configuration/secrets/`
- `cf` secrets commands: `https://developers.cloudflare.com/cf/wrangler/reference/`
- TMDB API key request: `https://developer.themoviedb.org/docs/getting-started`
- TMDB application auth: `https://developer.themoviedb.org/docs/authentication-application`
