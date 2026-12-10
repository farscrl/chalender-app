# chalender.ch Frontend

This is the source code for the [chalender.ch](https://chalender.ch) PWA.

## Technology Stack

- **Framework:** Angular with Server-Side Rendering (Express)
- **Styling:** SCSS
- **Package manager:** pnpm
- **Tests:** Vitest
- **CI/CD:** GitHub Actions, Docker

## Getting Started

### Prerequisites

- Node.js 26
- pnpm: the exact version is pinned in the `packageManager` field of `package.json`. The easiest way to get it is Corepack:

  ```sh
  corepack enable
  ```

  Node.js 25+ no longer ships Corepack; install it with `npm install -g corepack` first.
- For local development: the [backend](https://github.com/farscrl/chalender-server), which the development configuration expects at `http://localhost:8082/api/` (see `src/environments/environment.ts`)

### Installation

1. Clone the repository and navigate into it
2. Install dependencies:

   ```sh
   pnpm install
   ```

### Running the Application

Start the development server:

```sh
pnpm start
```

Then open `http://localhost:4200` in your browser. The app reloads automatically on source file changes.

### Tests and Linting

| Command | Description |
| --- | --- |
| `pnpm test` | Run the unit tests (Vitest, `*.spec.ts`) |
| `pnpm lint` | Run ESLint |

Lint still reports some open accessibility findings in templates, so it is not enforced in CI yet.

### Building

| Command | Description |
| --- | --- |
| `pnpm run build:ssr:staging` | Build for staging |
| `pnpm run build:ssr:prod` | Build for production |
| `pnpm build` | Same as `build:ssr:prod` (default configuration) |

Build artifacts are placed in `dist/`.

### Running the SSR server

After a build, start the SSR server with:

```sh
pnpm run serve:ssr:chalender-frontend
```

The server listens on port `4000` by default; set the `PORT` environment variable to change it.

### Docker

A multi-stage Dockerfile is included. Build with:

```sh
docker build --build-arg ANGULAR_ENV=prod -t chalender-frontend .
```

`ANGULAR_ENV` is either `prod` or `staging`. The runtime image is based on `node:26-bookworm-slim` (Debian 12, the newest Debian release Virtuozzo supports for custom containers), runs as the unprivileged `node` user, and serves on port `4000` (configurable via `PORT`):

```sh
docker run -p 4000:4000 chalender-frontend
```

### CI/CD

Two GitHub Actions workflows build the Docker images for `staging` and `prod` and push them to Docker Hub (`farscrl/chalender-frontend`):

- `docker_dev.yml` runs on every push to `main` and pushes the `latest-staging` and `latest-prod` tags. Pull requests are only built, not pushed.
- `docker.yml` is started manually and additionally tags the images with the version from `package.json` (e.g. `1.3.1-prod`).

## Technical Notes

### Back Routing

To restore the events list after navigating back, a custom `RouteReuseStrategy` is defined. Routes that include a `reuseRouteKey` in their route data will be reused — this key must be unique per route.

A custom router outlet (`AppRouterOutletDirective`, used as `<ng-container appRouterOutlet />` in `app.component.html`) exposes the `onAttach` and `onDetach` lifecycle events to the reused components.

### Service Worker / PWA

The Angular service worker is only active in production builds and not when the app runs inside an iframe. `AppUpdateService` checks for new versions and activates a downloaded update on the next navigation, so users don't keep running an outdated version.

### Embedding (iframe)

The app can be embedded in other websites. URL parameters such as `iframe`, `showSearch`, `showViewSelection`, `showAddButton` and `showTopNavigation` configure the embedded view; they are kept in the URL while the user changes the filters.

## Contributing

Contributions are welcome! Feel free to fork the repository and submit a pull request with improvements or bug fixes.

## License

This project is licensed under the Mozilla Public License 2.0 (MPL 2.0) — see the [LICENSE](LICENSE.md) file for details.
