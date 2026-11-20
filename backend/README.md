# Library Loan API

FastAPI + async SQLAlchemy REST API for a small library: catalogue books,
register members, and lend books with due dates and returns.

## Run locally

```bash
uv sync
cp .env.example .env      # optional; SQLite works by default
uv run fastapi dev main.py
# or: uv run uvicorn main:app --reload
```

Interactive docs: <http://localhost:8000/docs>

For the full stack, the root `docker compose up --build` command is used
instead; see the [root README](../README.md).

## Environment variables

Defined in `app/config.py` and read from `backend/.env`:

| Variable | Default | Purpose |
| -------- | ------- | ------- |
| `APP_NAME` | `Library Loan Management` | API title |
| `APP_DESCRIPTION` | REST API description | API description |
| `APP_VERSION` | `0.1.0` | API version |
| `DEBUG` | `false` | SQL echo and debug mode |
| `DATABASE_URL` | `sqlite+aiosqlite:///./app.db` | SQLAlchemy URL; use `postgresql+psycopg://...` for Postgres |
| `CORS_ORIGINS` | `[]` | JSON list of allowed origins |

`psycopg[binary]` is installed as a prebuilt wheel, so no Postgres client
headers or compilation are needed.

## Endpoints

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | `/api/health` | Liveness |
| GET | `/api/health/ready` | Readiness (checks DB) |
| GET | `/api/summary` | Counts of books, members, active and overdue loans |
| GET | `/api/books` | List books (`limit`, `offset`) |
| POST | `/api/books` | Add a book |
| GET | `/api/books/{id}` | Get a book |
| PATCH | `/api/books/{id}` | Update a book |
| DELETE | `/api/books/{id}` | Remove a book (and its loan history) |
| GET | `/api/members` | List members (`limit`, `offset`) |
| POST | `/api/members` | Register a member |
| GET | `/api/members/{id}` | Get a member |
| PATCH | `/api/members/{id}` | Update a member |
| DELETE | `/api/members/{id}` | Remove a member (and their loan history) |
| GET | `/api/loans` | List loans; `?status=active\|overdue\|returned` |
| POST | `/api/loans` | Borrow a book (`book_id`, `member_id`, optional `days`) |
| GET | `/api/loans/{id}` | Get a loan |
| POST | `/api/loans/{id}/return` | Return a book |

The health router under `app/routers/health.py` is the single source of truth
for health checks. There are no `/health` aliases.

## Loan rules

- A book can only have one active loan at a time — a second borrow returns `409`.
- A member can borrow at most three books at once.
- Loans default to 14 days (`days` can be 1–90).
- Status is derived as `active`, `overdue`, or `returned`.

## Folder structure

```
backend/
├── main.py                 # app assembly and lifespan
├── app/
│   ├── config.py           # pydantic-settings configuration
│   ├── db/
│   │   ├── session.py      # async engine and session dependency
│   │   └── seed.py         # one-time demo data
│   ├── models/             # SQLAlchemy models (Book, Member, Loan)
│   ├── schemas/            # Pydantic request/response models
│   ├── repositories/       # data access and loan-rule queries
│   └── routers/            # API routers (books, members, loans, summary, health)
├── Dockerfile              # multi-stage, non-root runtime
├── .dockerignore
└── .env.example
```

The database schema is created on startup and seeded once with demo records.
Swap this for Alembic migrations in production.
