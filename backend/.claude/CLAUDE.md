# Capston.ai - Plugin Backend (NestJS)

## ⚠️ Ports Configuration

See root `CLAUDE.md` for global port rules.

- Plugin backend staging port: `4000`
- FastAPI backend: `8000`
- PostgreSQL: `5432`
- Redis: `6379`

Do not change ports to avoid conflicts. If a port is occupied, stop the conflicting process or container instead of changing the configured port.

## Project Overview

This service is the plugin backend integrated into the monorepo under `backend/`. It is a NestJS backend used for plugin-related features and shares the staging Docker network with the main SaaS services.

## Tech Stack

- Framework: NestJS
- Language: TypeScript
- ORM: TypeORM
- Database: PostgreSQL
- Package Manager: Yarn
- Monorepo Tooling: Lerna / workspaces
- Containerization: Docker / Docker Compose

## Project Structure

```text
backend/
├── package.json
├── yarn.lock
├── lerna.json
├── Dockerfile
├── dockerfiles/
├── packages/
│   ├── linter/
│   └── server/
│       ├── src/
│       ├── assets/
│       ├── test/
│       ├── package.json
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── tsconfig.build.json
```

## Runtime Service

- Docker Compose service name: `plugin-backend`
- Container name: `capston_plugin_backend`
- Exposed port: `127.0.0.1:4000:4000`

## Environment Variables

The service expects the following staging variables.

### Required

- `PLUGIN_JWT_SECRET`
- `PLUGIN_DATABASE_NAME`
- `PLUGIN_DATABASE_USERNAME`
- `PLUGIN_DATABASE_PASSWORD`

### Optional / feature-dependent

- `PLUGIN_SERVER_URL`
- `PLUGIN_SWAGGER_USER`
- `PLUGIN_SWAGGER_PASSWORD`
- `PLUGIN_STRIPE_SECRET_KEY`
- `PLUGIN_STRIPE_WEBHOOK_SECRET`
- `PLUGIN_OPENAI_API_KEY_V4`
- `PLUGIN_BREVO_API_KEY`
- `PLUGIN_EMAIL_SENDER`
- `PLUGIN_GSC_CLIENT_ID`
- `PLUGIN_GSC_CLIENT_SECRET`
- `PLUGIN_GSC_REDIRECT_URI`

## Database Configuration

The plugin backend uses PostgreSQL through Docker network access.

Expected values in staging:

- `DATABASE_HOST=postgres`
- `DATABASE_PORT=5432`

The plugin backend has been validated with a running PostgreSQL container and successful migrations on staging.

## FastAPI Communication

No explicit FastAPI client usage was identified in the original plugin backend code during repository inspection.

However, Docker network connectivity from `capston_plugin_backend` to the main FastAPI backend was validated through the internal health endpoint:

- `http://backend:8000/health`

This confirms that the plugin backend can reach the FastAPI service on the shared Docker network when needed.

## Docker / Compose Notes

The plugin backend was integrated into the main monorepo Docker Compose configuration as a dedicated service.

It is intended to run with the staging/prod profile alongside:

- `postgres`
- `redis`
- `backend` (FastAPI)
- `frontend`
- `worker / beat / flower`

## Build and Start

Useful commands:

### Build

```bash
docker compose --env-file .env.staging --profile prod build plugin-backend
```

### Start

```bash
docker compose --env-file .env.staging --profile prod up -d plugin-backend
```

### Logs

```bash
docker compose --env-file .env.staging --profile prod logs -f plugin-backend
```

### Status

```bash
docker compose --env-file .env.staging --profile prod ps plugin-backend
```

## Health / Smoke Tests

### Basic response

```bash
curl http://127.0.0.1:4000
```

Expected response:

```text
Hello World!
```

### Products endpoint

```bash
curl http://127.0.0.1:4000/products
```

Expected response:

```json
[]
```

## NestJS Build / Runtime Notes

The production startup path requires the compiled NestJS output to exist in `dist/`.

If startup fails with:

```text
Cannot find module '/server/packages/server/dist/main'
```

then the build step is missing and the Dockerfile must build the server before running production mode.

## Current Status

Validated on staging:

- service integrated in monorepo
- Docker Compose service added
- environment variables configured
- database connection working
- migrations executed successfully
- service starts successfully
- HTTP endpoints respond on port `4000`
- network reachability to FastAPI confirmed

## Conventions

- Keep this service isolated under `backend/`
- Do not move it into `backend/` (FastAPI)
- Do not change the exposed port without updating the root documentation
- Prefer Docker-based validation on staging over ad-hoc local server runs
- Keep secrets only in `.env.staging`, never commit real credentials

## Troubleshooting

### Database auth failure

Check:

- `PLUGIN_DATABASE_USERNAME`
- `PLUGIN_DATABASE_PASSWORD`
- `PLUGIN_DATABASE_NAME`

### Stripe startup failure

Check:

- `PLUGIN_STRIPE_SECRET_KEY`

### Build failure

Check:

- Yarn registry/network
- `yarn install`
- NestJS build output

### Service restarts in loop

Inspect:

```bash
docker compose --env-file .env.staging --profile prod logs -f plugin-backend
```
