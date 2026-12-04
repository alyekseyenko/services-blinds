# Field operations platform for blinds installers

[![CI](https://github.com/alyekseyenko/services-blinds/actions/workflows/ci.yml/badge.svg)](https://github.com/alyekseyenko/services-blinds/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript)
![Tests](https://img.shields.io/badge/unit%20tests-770%2B-brightgreen)
![PWA](https://img.shields.io/badge/offline--first-PWA-0ea5e9)

**Production software** (sanitized public copy). A multi-role PWA that runs the **field day** — agenda, millimetre measurements, warehouse prep, visit close — on top of **Twenty CRM**, even when the van has no signal.

It does **not** price blinds. A **separate quoting app** (catalog grids, margins, printable proposals) writes commercial quotes into the **same CRM**. This repo never imports that codebase; they meet at Twenty + n8n. That is a bounded-context split, not a missing feature.

UI copy is **Portuguese (Portugal)**. This README is English so a recruiter can read it in five minutes.

> No customer PII, no real company name, no production hosts or keys. Secrets live only in server `.env.local`.

### Role & scope

**Sole architect and lead engineer** (design → build → operate) for this production system: multi-role offline PWA, Twenty CRM integration, warehouse and CEO surfaces, HMAC public portals, transactional outbox to n8n, and SRE observability. **~20 daily users** across technicians, warehouse, ops, executive, and support — real field operations, anonymized in this public repo.

---

## Why it exists (the business problem)

The company already sold in CRM. **Execution did not:** who is on site, what was measured, what is packed, when the install happens. That lived in WhatsApp, spreadsheets, and phone calls.

That gap is cash:

| Leak | What it costs |
|------|----------------|
| Technician types notes at night | Wrong millimetres → remakes and revisits |
| Warehouse discovers missing parts on install day | Van idle, customer delayed |
| Ops dispatches from a whiteboard | Slow routes, double-booked techs |
| CEO sees numbers at month-end | No live forecast, no ranking, no NPS loop |

This app is the **operations system of record**. CRM is the shared commercial spine. A sibling **quoting** product owns price lists and proposals. n8n sends WhatsApp / PDF / email. Field ops live here.

```
Lead → quote (other app) → CRM opportunity
     → measure on site (this app) → warehouse prep → install → close visit
     → CRM stage + n8n (PDF / WhatsApp / rating link)
```

Each field hand-off is a typed Server Action plus an **outbox event** (idempotent). No dual-write from the browser. Quotes never travel through this PWA.

---

## Who uses it (~20 people in production)

| Role | They open | Business effect |
|------|-----------|-----------------|
| **Technician** | `/dashboard` — day list, GPS, measurements, close visit **offline** | Work continues with no signal; fewer “I’ll type it tonight” errors |
| **Warehouse** | `/armazem` — per-item prep status + notes into CRM | Install day starts with material ready |
| **Ops (admin / member)** | `/admin` — map, calendar, mass schedule, history | Dispatch in minutes, not a phone round |
| **CEO** | `/ceo` — revenue, weighted forecast, win rate, km, rankings, feedback | Decisions from live data, not a spreadsheet |
| **Customer** | HMAC link — rate or cancel, no account | Less inbound admin; structured NPS into the pipeline |
| **SRE (strict admin)** | Observability — outbox, CRM breaker, sync telemetry | Automations fail visibly and can be retried |

---

## What this repo is meant to prove

Not a tutorial CRUD app. A **modular monolith** I designed, shipped, and operate.

| Bar | Evidence in this repo |
|-----|------------------------|
| **Product sense** | Roles, stages, and cash-flow path are explicit — quoting is another product on the same CRM, not a blob in this repo |
| **Reliability** | IndexedDB queue (retries, multi-tab lock, telemetry) + transactional outbox to n8n |
| **Integration** | Twenty GraphQL with timeouts, retries, **circuit breaker**; CRM field names live in one contract |
| **Security** | JWT + RBAC (`proxy.ts` + actions), HMAC public portals, **no CRM writes from client bundles** |
| **Maintainability** | Domain folders + **600-line CI ratchet** — **zero god files** in `src/` |
| **Judgement** | Microservices were rejected on purpose (team size, deploy risk). ADRs document why. |

**Stack:** Next.js 16 · React 19 · TypeScript · Zod · Tailwind v4 · Dexie · NextAuth · Postgres (measurements) · Redis (optional) · Docker · Vitest (770+) · Playwright · GitHub Actions.

---

## Eight-minute walkthrough (open these)

If you only read code, start here:

| Minutes | Open | Why |
|---------|------|-----|
| 1 | [`src/lib/crm/contract.ts`](src/lib/crm/contract.ts) | Domain: stages, task status, roles — UI never hardcodes Twenty strings |
| 2 | [`src/lib/crm/pipelineTransitions.ts`](src/lib/crm/pipelineTransitions.ts) | Funnel writes have **one gateway** (`EM_CURSO` must not move the pipeline) |
| 2 | [`src/lib/sync/syncQueueEnqueue.ts`](src/lib/sync/syncQueueEnqueue.ts) | Offline-first: try online under a lock, else IndexedDB |
| 1 | [`src/lib/outboxQueue.ts`](src/lib/outboxQueue.ts) + [`src/lib/integrations/outboxEvents.ts`](src/lib/integrations/outboxEvents.ts) | CRM commit ≠ WhatsApp send; idempotency + schema version |
| 1 | [`src/lib/ceo/aggregators.ts`](src/lib/ceo/aggregators.ts) | Pure finance / ranking / warehouse stats — testable without GraphQL |
| 1 | [`src/lib/__tests__/fileSizeFitness.test.ts`](src/lib/__tests__/fileSizeFitness.test.ts) | Fitness function: new files cannot exceed 600 lines |
| — | [`docs/adrs/`](docs/adrs/) | Decisions, not folklore |

Then skim [`docs/END_TO_END_BUSINESS_FLOW.md`](docs/END_TO_END_BUSINESS_FLOW.md) if you want CRM stage → field → automation in one page.

---

## How the system is shaped

```mermaid
graph TB
    subgraph People
        TECH[Technician PWA]
        ADMIN[Ops map / calendar]
        CEO[CEO metrics]
        WH[Warehouse]
    end

    subgraph App["This Next.js app"]
        PROXY[Auth proxy + RBAC]
        ACTIONS[Server Actions]
        IDB[IndexedDB sync queue]
        OUTBOX[Transactional outbox]
        OBS[SRE checks]
    end

    subgraph Outside
        QUOTE[Quoting app — proposals]
        CRM[(Twenty CRM)]
        N8N[n8n automations]
        MAPS[Maps]
        PORTALS[HMAC portals]
    end

    QUOTE -->|push quote / stage| CRM

    TECH --> PROXY
    ADMIN --> PROXY
    CEO --> PROXY
    WH --> PROXY
    PROXY --> IDB --> ACTIONS
    ACTIONS --> CRM
    ACTIONS --> OUTBOX --> N8N
    OUTBOX --> PORTALS
    ACTIONS --> MAPS
    OBS --> CRM
    OBS --> OUTBOX
```

**Ownership**

| System | Owns | How it talks |
|--------|------|----------------|
| **Quoting app** (sibling repo) | Supplier catalogs, margins, printable proposals | Writes into Twenty (webhook). **Not** called from this PWA. |
| **Twenty CRM** | Accounts, pipeline stages, proposals, payments | GraphQL from this app; REST/webhook from quoting |
| **This app** | Agenda, mm measurements, warehouse, CEO ops metrics, HMAC portals | Server Actions → CRM; outbox → n8n |
| **n8n** | WhatsApp, email, PDF, Drive | Env-routed webhooks from both apps |

**Choices that matter (and why)**

- **Offline queue on the device** — field signal is unreliable; failed sync is visible, not silent ([ADR 002](docs/adrs/002-offline-queue.md)).
- **Server Actions as use cases** — `{ success, data?, error? }`; GraphQL only in `src/lib/crm/*` (`server-only`).
- **Outbox instead of dual-write** — persist in CRM, then notify n8n with retries and dead-letter.
- **HMAC portals** — rating / cancel without login; tokens expire and are scoped ([ADR 003](docs/adrs/003-public-portal-tokens.md)).
- **Stage-first visits** — type comes from CRM stage + title, not a second “service type” field that drifts.

**What we accepted:** eventual consistency with CRM; **one app instance** today (shared Redis/DB if we ever scale out); quoting and field ops stay **two products** that share CRM, not one mega-app.

**What we refused:** microservices for ~20 users; a plugin kernel inside the app (n8n already is that); client-side CRM mutations.

Full trade-offs: [ADR 004](docs/adrs/004-architecture-characteristics.md).

---

## Layout

```
src/
├── actions/           # Authorized use cases (Server Actions)
├── app/               # dashboard, admin, ceo, armazem, HMAC portals, API
├── components/        # UI by domain
├── lib/
│   ├── agenda/        # In-app bell / diffs (ops, not browser push)
│   ├── ceo/           # Metrics: CRM queries + pure aggregators
│   ├── crm/           # GraphQL, contract, opportunities (stage writes gated)
│   ├── measurements/  # Postgres repo + admin use cases
│   ├── observability/ # SRE registry
│   ├── sync/          # Offline enqueue / retry / runtime
│   └── visits/        # Close visit, on-site extras, timings
└── proxy.ts           # Next.js 16 auth + RBAC
docs/adrs/
```

UI cannot import `@/lib/crm/client` (`npm run lint:boundaries`).

---

## Run it locally

Node **22**. You need a Twenty workspace (or a stub URL) and `.env.local` from [`.env.example`](.env.example). CI does **not** need production secrets.

```bash
git clone https://github.com/alyekseyenko/services-blinds.git
cd services-blinds
npm install
cp .env.example .env.local
npm run dev
```

| Command | What it proves |
|---------|----------------|
| `npm run validate` | `tsc` + Vitest + boundary lint |
| `npm run test:e2e:smoke` | Playwright login smoke |
| `npm run build` | Production compile |

There is **no public live demo** (real customers). Review CI + this README + the files above.

---

## Recent updates (sanitized)

Production ships an **in-app “Atualizações”** panel (`src/lib/changelog/entries.ts`) for the team. This table is a **public, English summary** of what changed recently — no customer names, no production URLs, no secrets. Full copy in the app stays pt-PT.

### December 2026

| Date | Area | What changed |
|------|------|----------------|
| 2026-12-04 | Admin | **Print CRM note** with a job header (service ref, contact fields, note body) for warehouse / incomplete visits — office roles only, browser print/PDF. |
| 2026-12-04 | App | **Responsive pass** on technician PWA, admin, CEO, and measurement sheets (safe areas, map overlays, hybrid max-width on desktop). |
| 2026-12-04 | CEO | Executive dashboard width, tabular KPIs, contrast fixes on commercial table. |
| 2026-12-04 | Map | Pin popup clarifies **last tech who visited** vs **scheduled** visit. |
| 2026-12-04 | Admin | History grid density (1–4 cards per row on large screens). |
| 2026-12-04 | UI | Denser filter bars (history, measurements, in-app updates). |
| 2026-12-04 | App | In-app updates timeline grouped by **month → day**. |
| 2026-12-04 | CEO | Visit duration metrics **exclude** visits closed the day after (fairer averages). |
| 2026-12-03 | Measurements | **General project notes** on sheets; export to PDF/XLSX; draft indicator on device. |
| 2026-12-03 | PWA | Team visits: **master + assistants**, read-only extra services for assistants. |
| 2026-12-03 | Visits | **Late closure** detection, history badges, admin/CEO metric hygiene. |

### November 2026 (highlights)

| Theme | What changed |
|-------|----------------|
| **Offline & sync** | Queue policy tweaks, sync telemetry, visit photo ledger hardening. |
| **Measurements** | Postgres-backed sheets, admin review, print state, warehouse prep linkage. |
| **Agenda** | In-app bell (not browser push) for schedule diffs; admin CRM feed. |
| **CEO** | CRM-sourced metrics, fleet km stats, commercial rankings, repair payment rollups. |
| **Integrations** | Outbox → n8n routing checks; optional **quoting** ingest bridge (separate product writes CRM). |
| **Public portals** | HMAC **rating** and **cancellation** links without login. |

Older entries remain in `entriesArchive.ts` inside the repo (still anonymized product copy).

---

## More depth (optional)

| Doc | When to open it |
|-----|-----------------|
| [END_TO_END_BUSINESS_FLOW.md](docs/END_TO_END_BUSINESS_FLOW.md) | Stage machine across CRM, field, n8n |
| [ARCHITECTURE_MASTER_BLUEPRINT.md](docs/ARCHITECTURE_MASTER_BLUEPRINT.md) | Long-form design |
| [E2E_OBSERVABILITY_SUITE.md](docs/E2E_OBSERVABILITY_SUITE.md) | How we know automations still work |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Outdoor PWA UX (48px targets, contrast) |
| [DEPLOY_HETZNER.md](docs/DEPLOY_HETZNER.md) | Docker / VPS pattern (no real IPs) |
| [AGENTS.md](AGENTS.md) | How the codebase is supposed to grow |

---

## Security

- Never commit `.env.local`, keys, or production URLs.
- This GitHub copy uses placeholders (`yourcompany.com`). Deploy scripts stay gitignored.
- Internal ops notes are not a live incident log.

## License

All rights reserved — portfolio / demonstration source. Not licensed for commercial reuse without permission.
