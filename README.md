# Library Loan Management

A beginner-friendly, containerized full-stack app for running a small library:
catalogue books, register members, lend books with due dates, and track returns
and overdue loans.

## Features

- FastAPI + async SQLAlchemy API with book, member, and loan resources
- Loan rules: one active loan per book, three-book member limit, overdue status
- SolidJS dashboard built with Kobalte, Phosphor Icons, and locally bundled fonts
- Nginx reverse proxy, PostgreSQL, Docker Compose healthchecks, and demo seed data

## Quick start

```bash
docker compose up --build
```

The app is served at <http://localhost>. API docs are at
<http://localhost/api/docs>.

See [backend/README.md](backend/README.md) and
[frontend/README.md](frontend/README.md) for local development instructions.

## Architecture Diagram

![Architecture Diagram](architecture.svg)

Regenerate the SVG with `node scripts/generate-architecture.mjs` (it loads Pele from a CDN).
