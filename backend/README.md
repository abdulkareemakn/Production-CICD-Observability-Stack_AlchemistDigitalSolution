# Library Loan API

FastAPI + async SQLAlchemy REST API for a small library: catalogue books,
register members, and lend books out with due dates and returns.

SQLite is used by default (`app.db`). Set `DATABASE_URL` to a
`postgresql+psycopg://...` URL to use PostgreSQL, as the Docker Compose stack
does. The database is created on startup and seeded once with a handful of
demo books, members, and loans.

## Run locally

```bash
uv sync
cp .env.example .env      # optional
uv run fastapi dev main.py
# or: uv run uvicorn main:app --reload
```

Interactive docs: <http://localhost:8000/docs>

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
| GET | `/api/loans` | List loans; filter with `?status=active\|overdue\|returned` |
| POST | `/api/loans` | Borrow a book (`book_id`, `member_id`, optional `days`) |
| GET | `/api/loans/{id}` | Get a loan |
| POST | `/api/loans/{id}/return` | Return a book |

`/health` and `/health/ready` are kept as legacy aliases for healthchecks.

## Loan rules

- A book can only have one active loan at a time — a second borrow returns
  `409 Conflict`.
- A member can borrow at most three books at once.
- Loans default to a 14-day period (`days` can be 1–90).
- A loan's `status` is derived as `active`, `overdue` (past `due_at`), or
  `returned`.
- Books report `available` and members report `active_loans` in list/detail
  responses.

The backend serves API routes only. The frontend is served by Nginx in
production (or by Vite's dev server locally).

## Structure

```
app/
  core/config.py        # pydantic-settings configuration
  db/session.py         # async engine + session dependency
  db/seed.py            # one-time demo data
  models/               # SQLAlchemy models (Book, Member, Loan)
  schemas/              # Pydantic request/response models
  repositories/         # data access, including loan rule queries
  routers/              # API routers
main.py                 # app assembly, schema creation and seeding
```
