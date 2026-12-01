# Configuration & Externalized Settings Inventory

The repository uses per-project package/build configuration and environment variables for API/database settings. Local `.env` files exist but were not opened; only variable names and non-sensitive example configuration are documented here.

## Configuration Sources

| Source | Type | Path/Location | Notes |
|---|---|---|---|
| Backend manifest and lock | Dependency/build | `restoflow-backend/package.json`, `package-lock.json` | Scripts, dependencies and resolved versions |
| Backend environment template | Runtime environment | `restoflow-backend/.env.example` | Example keys; no real secret values reproduced |
| Backend local environment | Runtime environment | `restoflow-backend/.env` | Present; contents not inspected |
| API bootstrap/config | Runtime setup | `restoflow-backend/server.js`, `src/app.js`, `src/config/` | Loads environment, connects MongoDB, configures Express |
| Admin Web manifest and lock | Dependency/build | `admin-dashboard/package.json`, `package-lock.json` | Vite scripts and dependency resolution |
| Admin Web Vite config | Build/dev server | `admin-dashboard/vite.config.js` | React plugin; no custom server/port configuration |
| Admin Web local environment | Runtime/build environment | `admin-dashboard/.env` | Present; contents not inspected |
| Restaurant Web manifest and lock | Dependency/build | `restaurant-dashboard/package.json`, `package-lock.json` | Vite scripts and dependency resolution |
| Restaurant Web Vite config | Build/dev server | `restaurant-dashboard/vite.config.js` | React plugin; no custom server/port configuration |
| Restaurant Web local environment | Runtime/build environment | `restaurant-dashboard/.env` | Present; contents not inspected |
| Flutter manifests and locks | Dependency/build | `restoflow_client/pubspec.yaml`, `pubspec.lock`; `restoflow_livreur/pubspec.yaml`, `pubspec.lock` | Dart constraints and resolved packages |
| Mobile API settings | Compile-time parameters | `restoflow_client/lib/utils/constants.dart`, `restoflow_livreur/lib/utils/constants.dart` | Uses `--dart-define` values |
| Tailwind/PostCSS config | Build/style | Each Web application root | Utility CSS/build configuration |
| Root README and docs | Documentation | `README.md`, `documentation/` | Setup and example configuration; not runtime sources |

No Docker Compose, Kubernetes, Helm, CI/CD deployment pipeline, external configuration server, Vault, Key Vault, AWS Secrets Manager, or infrastructure-as-code manifest was identified in the inspected repository.

## Build Profiles

| Profile | Activation | Purpose | Key Dependencies/Plugins |
|---|---|---|---|
| Backend `dev` | `npm run dev` | Local development with Nodemon | Backend dependencies and Nodemon |
| Backend `start` | `npm start` | Start API process | Express and backend runtime dependencies |
| Admin Web `dev` | `npm run dev` | Vite development server | React and Vite React plugin |
| Admin Web `build` | `npm run build` | Production bundle | Vite |
| Admin Web `preview` | `npm run preview` | Preview the production bundle | Vite |
| Admin Web `lint` | `npm run lint` | ESLint check | ESLint configuration and React plugins |
| Restaurant Web `dev/build/preview/lint` | Corresponding npm script | Development, build, preview and lint | Vite, React, ESLint and plugins |
| Flutter apps | Flutter CLI commands | Run/build/test mobile app | Flutter SDK; no custom product flavors identified |

No Maven, Gradle, MSBuild, or unified monorepo build profile exists.

## Runtime Profiles

| Profile | Activation Method | Config Files | Key Overrides |
|---|---|---|---|
| Backend development | `NODE_ENV=development` | Backend `.env` local file (contents not inspected) | Morgan request logging enabled in development |
| Backend other runtime | `NODE_ENV` supplied by environment | Same backend app sources | Logging branch differs; deployment profile is not otherwise formalized |
| Web development | Vite `dev` command | Vite and environment variables | `VITE_API_URL`; default API URL points to local backend |
| Web production build | Vite `build` command | Vite and environment variables | `VITE_API_URL` can be provided at build time |
| Mobile development | Flutter build/run plus `API_ENV` | `constants.dart` and Dart defines | `API_HOST`, `API_PORT`, `API_ENV`; currently forms HTTP URL |
| Production hosting | **À confirmer** | No deployment profile found | TLS, hostnames, secrets and environment separation not configured in repository |

The exact `.env` values and any untracked local overrides were not read. No production-specific environment file was inspected or identified.

## Properties Inventory

### Backend

| Property Key | Default / example | Profiles | Source |
|---|---|---|---|
| `PORT` | `5000` in example / server default | Runtime | `.env.example`, server bootstrap |
| `NODE_ENV` | `development` in example | Runtime | `.env.example`; enables development request logging |
| `MONGO_URI` | Local MongoDB URI in example; actual URI masked/not inspected | Runtime | `.env.example`, database connection module |
| `JWT_SECRET` | `[MASKED - set a private random value]` | Runtime | `.env.example`, JWT utilities |
| `JWT_EXPIRES_IN` | `7d` default/example | Runtime | `.env.example`, JWT utilities |
| `CLIENT_URL` | Local Web origins in example; actual configured value not inspected | Runtime | `.env.example`, CORS setup |

### Admin Dashboard

| Property Key | Default / example | Profiles | Source |
|---|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Development/build-time | API client source; may be overridden in Vite environment |

### Restaurant Dashboard

| Property Key | Default / example | Profiles | Source |
|---|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Development/build-time | API client source; may be overridden in Vite environment |

### Flutter applications

| Property Key | Default / example | Profiles | Source |
|---|---|---|---|
| `API_HOST` | Local development host candidates | Compile-time | `--dart-define`, constants utility |
| `API_PORT` | `5000` | Compile-time | `--dart-define`, constants utility |
| `API_ENV` | Local/development selection | Compile-time | `--dart-define`, constants utility |

Exact mobile fallback host values are intentionally not repeated here; they are source-level development defaults, not production settings.

## Startup Parameters & Resource Requirements

| Service | JVM/Runtime Options | Memory | Instance Count |
|---|---|---|---|
| MongoDB | MongoDB server process; connection configured with `MONGO_URI` | Not specified | One logical database connection target observed |
| Backend | Node.js; `PORT`, `NODE_ENV` and environment configuration | Not specified | One API process in local setup |
| Admin dashboard | Vite dev server or static production bundle | Not specified | One client |
| Restaurant dashboard | Vite dev server or static production bundle | Not specified | One client |
| Flutter client | Flutter runtime on selected device/emulator | Device-dependent; not specified | One app instance |
| Flutter driver | Flutter runtime on selected device/emulator | Device-dependent; not specified | One app instance |

No JVM settings, container memory/CPU limits, autoscaling rules, or production instance counts were found.

## Startup Dependency Chain

1. MongoDB must be available at the configured `MONGO_URI`.
2. The backend loads environment configuration and connects to MongoDB before listening.
3. Web and mobile clients can call the API after it is reachable.
4. No readiness probe, retry/wait orchestration, container `depends_on`, or startup timeout configuration was found.

The public health endpoint is `GET /api/health`; it confirms API process response but was not found to verify database readiness.

## Secrets & Sensitive Configuration

| Secret Reference | Type | Storage (masked) |
|---|---|---|
| `JWT_SECRET` | JWT signing secret | Backend environment variable; value not inspected or documented |
| `MONGO_URI` | Database connection string; may contain credentials | Backend environment variable; actual value not inspected |
| Local `.env` files | Environment configuration, potentially sensitive | Present in backend and Web projects; contents deliberately not opened |

### Secrets Provisioning Workflow

The backend uses environment variables loaded through dotenv; the repository contains an `.env.example` for local setup. No managed identity, cloud secret store, encrypted configuration, CI secret binding, or automated provisioning workflow was identified. Developers should create a private local `.env`, use unique random JWT secrets, exclude environment files from version control, and inject secrets through a managed secret store if deployment infrastructure is later selected. Production identity, access policy, rotation cadence, and secret distribution are **À confirmer**.

## Feature Flags

| Flag Name | Default | Controlled By |
|---|---|---|
| No application feature-flag framework or business feature toggle identified | N/A | N/A |

`NODE_ENV` changes development logging and `API_ENV` selects mobile environment behavior; these are environment settings, not feature rollout controls.

## Framework & Runtime Versions

| Component | Version | Source |
|---|---|---|
| Node.js | `24.21.0` locally observed; no `engines` declaration | Local environment and backend manifest |
| npm | `11.19.0` locally observed | Local environment |
| Express | `5.3.0` lockfile-resolved; manifest range `^5.3.0` | Backend package files |
| Mongoose | `9.12.1` lockfile-resolved; manifest range `^9.11.2` | Backend package files |
| React / React DOM | `19.3.1` lockfile-resolved | Both Web lockfiles |
| Vite | Admin `8.3.4`; Restaurant `8.3.5` lockfile-resolved | Web lockfiles |
| Flutter / Dart | `3.47.9` / `3.13.7` locally observed; Dart `^3.13.7` declared | Local environment and pubspec files |
| MongoDB server | **À confirmer** | No server version declared |
| Docker base image | None identified | No Dockerfile found |

> Note: Local `.env` values and production configuration were not inspected. Some external configuration and runtime details could not be fully identified.
