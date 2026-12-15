---
name: tests
description: Writes Vitest unit tests and Cypress integration tests for the Duchas Zegama front, API, and sports-center process. Use when adding a test runner, a unit test, or a browser flow.
---

# Tests — Duchas Zegama

No test runner is installed yet. Add Vitest or Cypress only in the package the task needs, and add the npm script in that same change.

On Windows PowerShell, chain commands with `;`, not `&&`. Do not print values from `.env`. Do not commit unless the user asks.

## Unit tests — Vitest

Use Vitest for logic that does not need a browser.

| Package | Files | Script |
| --- | --- | --- |
| `duchas-zegama-front` | `src/**/*.test.ts`, `src/**/*.test.tsx` | `test`: `vitest run` |
| `duchas-zegama-api` | `src/**/*.test.ts` | `test`: `vitest run` |
| `duchas-zegama-process` | `src/**/*.test.ts` | `test`: `vitest run` |

The API and the process import local modules with a `.js` suffix. Tests import them the same way. A unit test does not start Vite, Express, MongoDB, Cypress, or the sports-center process. Mock the network and the database at the boundary. Do not call Atlas.

## Integration tests — Cypress

Cypress lives only in `duchas-zegama-front`. It drives the real UI.

- Config: `cypress.config.ts`. `baseUrl` is `CYPRESS_BASE_URL` or `http://localhost:5173`.
- Specs: `cypress/e2e/*.cy.ts`.
- Script: `test:e2e` = `cypress run`.
- The front must be on port 5173 and the API on the URL in `VITE_API_URL` (default `http://localhost:3000`).
- Buying a ticket also needs `duchas-zegama-process` connected. Login, registration, and incidents do not.
- Assert the Spanish text the user sees.
- Keep a test account in Cypress env (`CYPRESS_USER_EMAIL`, `CYPRESS_USER_PASSWORD`). Do not hardcode passwords in specs.
- Call the real API. Use `cy.intercept` only to force a failure that cannot be set up safely, such as the API being down or the daily incident limit.

## Flows worth covering

- A wrong login stays on Acceso and shows the API message. It does not open the ticket screen.
- A correct login opens Ticket de ducha.
- A failed incident or ticket request shows the API `error` string.
- With the sports-center process connected, Comprar ticket shows the door code and Histórico lists it.

## Checks

Run the test script you added. If production code also changed, run `npx tsc --noEmit` in the API or the process, and `npm run lint` in the front.
