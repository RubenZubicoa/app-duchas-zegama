---
name: repo
description: Manages the Duchas Zegama workspace of two npm packages, scripts, gitignore, and env variable names. Use when organizing the repo, running the front or API, ignoring secrets, or preparing commits. Does not commit unless the user explicitly asks.
---

# Repo — Duchas Zegama

The workspace root holds two independent packages. There is no root `package.json`.

| Package | Dev | Check |
| --- | --- | --- |
| `duchas-zegama-front` | `npm run dev` (Vite, port 5173) | `npm run lint` |
| `duchas-zegama-api` | `npm run dev` (`tsx watch`, port from `PORT`) | `npx tsc --noEmit` |

On Windows PowerShell, chain commands with `;`, not `&&`.

## Secrets

`duchas-zegama-api/.env` is local and gitignored. Required names: `JWT_SECRET`, `MONGO_URI`, `MONGO_DB_NAME`, `PORT`, `INCIDENT_NOTIFY_EMAIL`, `PROCESS_TOKEN`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID`. Optional: `CORS_ORIGIN` and `FRONTEND_URL` (default `http://localhost:5173`). Never commit that file, never print its values, and never put credentials in source or in `.cursor`.

## Git

Commit or push only when the user asks in the current request. Do not change git config, skip hooks, or force-push. Leave `node_modules` and `dist` untracked. Project Cursor config under `.cursor/` is part of the repo.

Before a requested commit, inspect status and diff, omit secrets, and use a short message about why the change exists.
