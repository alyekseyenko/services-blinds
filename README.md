# Acme Blinds — field operations demo

Offline-first PWA for technicians, warehouse, and operations. Built for a flooring and blinds company group: day agenda, on-site measurements, warehouse prep, visit close, and a map for dispatch. It keeps working without signal and syncs with Twenty CRM when the connection returns.

This repository is an anonymized demo for a portfolio. It has no real customers, staff, hosts, or credentials.

## Stack

Next.js 16 · React 19 · TypeScript · Zod · Tailwind CSS · Dexie (offline queue) · NextAuth · Postgres (measurements) · Redis · Docker · Vitest · Playwright

UI copy is Portuguese (Portugal).

## Run locally

Node 22. Copy the env template and fill the placeholders. You need a Twenty workspace, or a stub URL, for CRM calls.

```bash
git clone https://github.com/alyekseyenko/services-blinds.git
cd services-blinds
npm install
cp .env.example .env.local
npm run dev
```

| Command | What it does |
|---------|----------------|
| `npm run dev` | Local app |
| `npm run validate` | Typecheck, unit tests, boundary lint |
| `npm run build` | Production build |

Secrets and real domains belong only in `.env.local`, which is gitignored. See `.env.example` for every variable.
