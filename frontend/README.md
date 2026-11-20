# Frontend

SolidJS 2 + Vite single-page app for the Library Loan Management system. It
shows a summary of the library and lets you manage books, members, and loans.

The UI is built with [Kobalte](https://kobalte.dev) (tabs, dialogs, text
fields, selects, buttons, and cards), [Phosphor Icons](https://phosphoricons.com),
and the Domine, IBM Plex Sans, and IBM Plex Mono fonts. Fonts and icons are
bundled locally, so the app works without a CDN.

It talks to the FastAPI backend via relative `/api/*` URLs — Vite proxies them
to `localhost:8000` in dev; Nginx does the proxying in production.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck
pnpm build        # output in dist/
```

In production, Nginx serves `dist/` and proxies `/api/*` to the backend.

## Features

- Summary cards for books, members, active loans, and overdue loans.
- Add/remove books and members.
- Borrow an available book to a member, with a configurable 1–90 day period.
- Return a book, with status badges for active, overdue, and returned loans.

## Notes on the Solid 2.0 stack

- runtime/renderer is `@solidjs/web` (`render` is no longer in `solid-js/web`)
- `@solidjs/vite-plugin` replaces `vite-plugin-solid`
- `tsconfig.json` uses `jsxImportSource: "@solidjs/web"`
- conditional classes use the object form `class={{ active: cond() }}` (the
  old `classList` attribute was removed in 2.0), and events use `onClick`
  (the `on:click` namespace was removed)
- `onSettled` replaces the old `onMount` lifecycle helper
