---
name: full-stack
description: Implements shower-management features across duchas-zegama-front (React, Vite, Tailwind) and duchas-zegama-api (Express, TypeScript, JWT, MongoDB). Use when changing UI, API routes, auth, tickets, incidents, or a contract shared by both apps.
---

# Full stack — Duchas Zegama

Work in the package that owns the change. A shared contract (ticket, incident, session) is updated in both apps in the same task.

## Layout

- `duchas-zegama-front`: React 19, Vite, Tailwind 4. No router. `App` switches home and `ShowerApp` with local state. Copy and errors stay in Spanish.
- `duchas-zegama-api`: Express 4, TypeScript ESM. Import local modules with a `.js` suffix. Layers: `types`, `models`, `controllers`, `routes`, `middleware`.

## API contract

Prefix `/api`. Login and register return `{ token, user }`. `token` is a JWT signed with `JWT_SECRET` (`sub` = user id, 7 days). Protected routes require `Authorization: Bearer <token>`.

| Method | Path | Auth | Body / result |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | no | `name`, `email`, `password` (min 6) |
| POST | `/api/auth/login` | no | `email`, `password` |
| GET | `/api/auth/me` | yes | `{ user }` |
| GET | `/api/tickets` | yes | `Ticket[]`, newest first |
| POST | `/api/tickets` | yes | one `Ticket`, code from process |
| POST | `/api/payments/checkout` | yes | `{ url, sessionId }` — Stripe Checkout |
| POST | `/api/payments/webhook` | Stripe signature | fulfills paid ticket (raw body) |
| GET | `/api/incidents` | yes | `Incident[]`, newest first |
| POST | `/api/incidents` | yes | `{ text }`, max 500 chars |

Public shapes, matched by `duchas-zegama-front/src/shower/types.ts`:

- Ticket: `id`, `code`, `boughtAt`
- Incident: `id`, `text`, `reportedAt`
- User: `id`, `name`, `email` (never password fields)

Users, tickets, and incidents are still in memory. MongoDB connects at startup and does not persist them yet. New persistence goes through `src/db/database.ts` and keeps these JSON shapes.

## Front

Auth forms collect name, email, and password but do not call the API yet. Tickets and incidents live in `ShowerApp` state. When wiring the API, send the Bearer token from login and keep each user on their own tickets and incidents.

UI changes are verified in the browser: exercise the changed flow, related screens, and empty or error states.

## Checks

- API: `npx tsc --noEmit` in `duchas-zegama-api`.
- Front: `npm run lint` in `duchas-zegama-front`.
- Do not print values from `.env`.
