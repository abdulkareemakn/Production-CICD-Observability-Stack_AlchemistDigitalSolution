# Library Loan Management

A beginner-friendly, containerized full-stack app for a small library: catalogue
books, register members, lend books with due dates, and track returns and
overdue loans.

## Features

- FastAPI + async SQLAlchemy API with book, member, and loan resources
- Loan rules: one active loan per book, three-book member limit, overdue status
- SolidJS 2 single-page dashboard built with Kobalte and Phosphor Icons
- Nginx reverse proxy, PostgreSQL 18, Docker Compose healthchecks, and demo seed data
- Timestamped database backups with a seven-day retention policy
- GitHub Actions CI: config validation, Dockerfile/shell linting, build, and smoke tests

## Architecture

![Architecture Diagram](architecture.svg)

All traffic enters through the Nginx proxy on port 80. The proxy forwards `/`
to the frontend container (Nginx serving the built SolidJS assets) and
`/api/*` to the backend container (FastAPI via uvicorn). The backend talks to
PostgreSQL over the isolated `library-net` network; database files live in the
named `postgres-data` volume, so they survive container recreation.

## Folder structure

```
.
├── compose.yaml              # builds/runs all four services
├── default.conf              # Nginx reverse-proxy config, mounted read-only
├── .env.example              # root-level env template (Postgres credentials)
├── architecture.svg          # architecture diagram
├── backend/                  # FastAPI application + Dockerfile
├── frontend/                 # SolidJS application + Dockerfile
├── scripts/
│   ├── backup_db.sh          # timestamped pg_dump + 7-day cleanup
│   └── generate-architecture.mjs
└── .github/workflows/ci.yaml # CI pipeline
```

Per-service details live in [backend/README.md](backend/README.md) and
[frontend/README.md](frontend/README.md).

## Environment variables

Copy the templates and fill them in. Both `.env` files are gitignored; never
commit real credentials.

| File | Variable | Purpose |
| ---- | -------- | ------- |
| root `.env` | `POSTGRES_USER` | Postgres superuser, also used by the backup script |
| root `.env` | `POSTGRES_PASSWORD` | Postgres password |
| root `.env` | `POSTGRES_DB` | Database name |
| `backend/.env` | `APP_NAME`, `DEBUG` | Application metadata |
| `backend/.env` | `DATABASE_URL` | SQLAlchemy URL; must use matching credentials and host `db` |
| `backend/.env` | `CORS_ORIGINS` | JSON list of allowed origins (same-origin Nginx needs none) |

Example `DATABASE_URL` for the Compose stack:
`postgresql+psycopg://library:change-me@db:5432/library`.

## Quick start

```bash
cp .env.example .env
cp backend/.env.example backend/.env
# edit both files so the credentials match
docker compose up --build
```

The app is served at <http://localhost>. Interactive API docs are at
<http://localhost/api/docs>. If port 80 is already in use, change the host side
of the proxy mapping in `compose.yaml`, e.g. `"8080:80"`.

## Health checks

The backend exposes liveness at `/api/health` and readiness at
`/api/health/ready`. Compose uses the liveness endpoint for the API healthcheck
and gates dependent services on `condition: service_healthy`. No legacy
`/health` aliases exist.

## Database backups

Run `./scripts/backup_db.sh` from anywhere; it changes to the repository root
itself. It dumps the running `db` container with `pg_dump`, writes a gzip file
to `backups/backup_<timestamp>.sql.gz`, and deletes files older than seven
days. The `backups/` directory is gitignored.

Restore:

```bash
gunzip -c backups/<file>.sql.gz | docker compose exec -T db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
```

## CI

`.github/workflows/ci.yaml` runs on pushes and pull requests: it validates
`docker compose config`, lints both Dockerfiles with Hadolint and the backup
script with ShellCheck, builds the images, starts the stack, checks
`/api/health` and `/api/books`, and tears everything down.

## Regenerating the diagram

```bash
node scripts/generate-architecture.mjs
```
