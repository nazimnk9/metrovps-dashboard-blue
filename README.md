# MetroVPS Console

Customer console for MetroVPS cloud hosting: servers, domains, DNS, billing, support and reseller tools.

Built with Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4, shadcn/ui and Recharts. The interface is designed as a transit map ("Metro Lines"): each area of the console is a line with its own colour (`config/lines.ts`), and its pages are stations.

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # then set SESSION_SECRET and DEMO_PASSWORD
npm run dev                  # http://localhost:3000
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Sign in with **Try the demo account** on the login screen, or with `DEMO_EMAIL` and `DEMO_PASSWORD`.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route type generation and `tsc --noEmit` |

To run the sample data in a production build, set `ALLOW_DEMO=true`.

## Project structure

```
src/
  app/            Routes: (auth), (console), invoice, CSV export
  features/       Per-domain server actions and interactive components
  components/
    layout/       Sidebar, top bar, mobile dock, command menu, user menu
    shared/       Data table, forms, sheets, stat cards, charts
    ui/           shadcn/ui primitives
  config/nav.ts   Single source for navigation (sidebar, search, pins)
  server/         Session, data access layer, backend adapter (server only)
  lib/            Types, catalog, formatting, Bangla dictionary
  proxy.ts        Route protection and per-request Content Security Policy
```

Pages are Server Components that read through `server/dal.ts`. Every change goes through a Server Action in `features/*/actions.ts`, which validates input with Zod before calling the backend.

## Data and backend

The app ships with an in-memory **mock backend**. All servers, invoices, tickets and usage figures are sample data, payments and provisioning are simulated, and changes are lost on restart.

To connect a real API, implement the `Backend` interface in `server/backend/types.ts`, return it from `server/backend/index.ts`, and add its name to the `BACKEND` option in `server/env.ts`.

## Security notes

- Sessions are signed, HTTP-only cookies.
- Each request gets a CSP nonce. Scripts and `<style>` elements require it. Inline `style` attributes are allowed (`style-src-attr 'unsafe-inline'`) for CSS variables and component positioning.
- Security headers are set in `next.config.ts`.
- `.env.local` holds secrets and is ignored by Git.

Before going live, replace the mock backend, set `ALLOW_DEMO=false`, and review rate limiting: `server/rate-limit.ts` should be backed by shared storage if you run more than one instance.

## Localisation and theming

The interface switches between English and Bangla (`lib/bn.ts`). Light and dark themes use CSS variables in `app/globals.css`.
