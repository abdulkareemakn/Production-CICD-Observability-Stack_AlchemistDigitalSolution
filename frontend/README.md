# Frontend

SolidJS 2 + Vite single-page dashboard for the Library Loan Management system.
It shows a summary of the library and lets you manage books, members, and loans.

## Local development

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck
pnpm build        # output in dist/
```

There is no runtime environment configuration. The app calls relative `/api/*`
URLs; Vite's dev server proxies them to `http://localhost:8000`, and Nginx
proxies them to the backend in production. No `frontend/.env` is needed.

## Folder structure

```
frontend/
├── index.html
├── vite.config.ts          # Solid plugin and /api dev proxy
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml     # pnpm dependency-resolution policy
├── src/
│   ├── index.tsx           # app entry point
│   ├── App.tsx             # dashboard UI
│   ├── api.ts              # typed API client
│   └── styles.css
├── Dockerfile              # Node builder -> Nginx static runtime
├── .dockerignore
└── README.md
```

## Production

The Dockerfile builds the app in a Node Alpine stage and copies `dist/` into
an `nginx:alpine` runtime. This frontend container serves the static files;
the separate reverse-proxy container routes `/` to it and `/api/*` to the
backend. See the [root README](../README.md) for the full stack.

## Features

- Summary cards for books, members, active loans, and overdue loans
- Add/remove books and members
- Borrow an available book to a member with a 1–90 day period
- Return a book, with status badges for active, overdue, and returned loans

## Notes on the Solid 2.0 stack

- `@solidjs/web` provides `render`; `solid-js/web` no longer exists
- `@solidjs/vite-plugin` replaces `vite-plugin-solid`
- `tsconfig.json` uses `jsxImportSource: "@solidjs/web"`
- `onSettled` replaces `onMount`
- conditional classes use `class={{ active: cond() }}` (not `classList`),
  and events use `onClick` (not `on:click`)
