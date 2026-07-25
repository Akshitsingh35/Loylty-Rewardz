# 🎯 Points Accrual Engine

A backend system that sits behind a loyalty/rewards program — businesses configure point-earning rules, users perform transactions, and the engine evaluates each transaction against active rules to award points, with a fully auditable ledger behind every balance.

Built as a software engineering internship take-home assignment.

## 📋 Table of contents

- [Overview](#-overview)
- [Tech stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting started](#-getting-started)
- [Seeded rules](#-seeded-rules)
- [Frontend dashboard](#-frontend-dashboard)
- [API reference](#-api-reference)
- [Transaction simulator](#-transaction-simulator)
- [Key design decisions](#-key-design-decisions)
- [Data model](#-data-model)
- [Known limitations](#-known-limitations)
- [Project structure](#-project-structure)

## 🔍 Overview

A user's points balance is never stored as a mutable field anywhere in this system. It's always derived live from an append-only ledger — which is what makes "why does this user have this balance?" answerable by construction, not by trusting a number that could have silently drifted.

Core guarantees:

| Guarantee | How it's enforced |
| --- | --- |
| No duplicate points from the same transaction | Database-level `UNIQUE` constraint on `idempotency_key`, not application logic |
| Every award is traceable to a rule + transaction | `points_ledger` foreign-keys into both, joined on every history query |
| Rules require no code changes to configure | Rules are rows (`type` + `config` JSONB), dispatched to evaluator functions by type |
| Multiple matching rules stack, don't compete | Every active earning rule is evaluated and summed independently |
| Daily caps can't silently claw back past earnings | Cap adjustments are clamped to never exceed what the current transaction proposed |

## 🛠 Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js |
| API framework | Express |
| Database | PostgreSQL |
| DB access | Raw SQL via `pg` (no ORM) |
| Frontend | React + Vite + React Router + Tailwind CSS v4 |
| Testing | Jest |

## 🏗 Architecture

```
Transaction simulator
        │
        ▼
   API layer (Express)  ──validates, checks idempotency
        │
        ▼
  Accrual engine  ──loads active rules, evaluates each
        │
        ├──► Rule evaluators (flat_rate, daily_cap, ...)
        │
        ▼
  Points ledger  ──one row per rule award, written atomically
        │
        ▼
     PostgreSQL
```

Rules, transactions, and ledger writes for a single request all happen inside one Postgres transaction (`BEGIN ... COMMIT` / `ROLLBACK`) — a crash mid-evaluation can never leave a transaction recorded without its ledger entries, or vice versa.

## 🚀 Getting started

> **Note:** this repo's root folder is currently named `Loylty Rewardz` (with a space) — rename it to something like `loylty-rewardz` before sharing, since spaces in folder names make every command more fragile than necessary. The steps below assume a clean, space-free folder name.

Prerequisites: Node.js, PostgreSQL running locally (or via Docker).

```bash
# 1. Clone and install
git clone <your-repo-url>
cd loylty-rewardz
npm install

# 2. Create the database
createdb loyalty_rewardz

# 3. Point the app at it
export DATABASE_URL="postgres://postgres:postgres@localhost:5432/loyalty_rewardz"
# ↑ update user/password if yours differ

# 4. Seed — creates tables + example rules, safe to re-run
npm run seed

# 5. Start the API
npm start
```

The API listens on `http://localhost:3000`. That's the whole backend setup — under 5 minutes on a machine with Postgres already installed.

## 🌱 Seeded rules

Running `npm run seed` creates:

| Rule | Type | Config | Behavior |
| --- | --- | --- | --- |
| Flat rate | `flat_rate` | `{amountPerPoint: 100}` | 1 point per ₹100, any transaction |
| Dining bonus | `flat_rate` | `{amountPerPoint: 50, category: "dining"}` | 1 point per ₹50, dining only — stacks with flat rate |
| Fuel bonus | `flat_rate` | `{amountPerPoint: 33, category: "fuel"}` | 1 point per ₹33, fuel only — stacks with flat rate |
| Daily cap | `daily_cap` | `{maxPerDay: 1000}` | 1,000 points/user/day, across all rules combined |

**Worked example:** a ₹350 transaction with `category: "dining"` earns ⌊350/100⌋ = 3 points from the flat rate, plus ⌊350/50⌋ = 7 points from the dining bonus → 10 points total, logged as two separate ledger rows.

The seed script uses `ON CONFLICT (name) DO NOTHING`, so re-running it is always safe — no duplicate rules, no errors.

## 🖥 Frontend dashboard

A React admin dashboard in `frontend/` (Vite + React Router + Tailwind CSS v4) — a separate app that talks to the backend over HTTP and never changes backend behavior.

```bash
# Terminal 1 — backend
npm start

# Terminal 2 — frontend
cd frontend
npm install   # first time only
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api/*` to `http://localhost:3000`, so the frontend never hardcodes the backend port.

| Page | What it does |
| --- | --- |
| Overview | Active rule count, one user's balance/points-today, recent ledger activity |
| Rules | Create / edit / activate / deactivate rules, with the `daily_cap` single-active guard surfaced inline |
| Transactions | Fire a mock transaction and see which rules fired; live simulator to watch a balance accrue in real time |
| Users | Balance + full ledger history lookup, cap-adjustment rows visually flagged |

## 📡 API reference

### Rule management

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/rules` | Create a rule (name, type, config) |
| PATCH | `/rules/:id` | Update a rule's name/config |
| POST | `/rules/:id/activate` | Activate a rule |
| POST | `/rules/:id/deactivate` | Deactivate a rule |
| GET | `/rules?active=true` | List rules, optional active filter |

### Transactions

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/transactions` | Submit a transaction, triggers accrual processing |

### Ledger / balance

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/users/:id/balance` | Current points balance (derived, never stored) |
| GET | `/users/:id/history` | Full ledger history, joined with rule + transaction detail |

## 🎲 Transaction simulator

```bash
npm run simulate
```

Fires randomized transactions at `POST /transactions` and prints each response — pair it with the dashboard's Users page to watch a balance accrue live.

## 🧠 Key design decisions

### Stacking, not "highest wins"

Every active earning rule is evaluated independently against a transaction; positive awards sum into a `proposedTotal`, and each rule gets its own ledger row. A flat-rate base-earn rule and a category bonus are meant to compound — not compete.

### Capping is a separate phase, not a competing rule

Cap rules don't join the earning-rule loop. After all earning rules are summed, the day's cap is checked once against the total:

```
flat_rate awards      +50
dining_bonus awards   +30
                       ───
proposed total          80

user's total today     970
daily cap              1000
allowed remaining        30

cap adjustment row      -50   ← written as its OWN ledger row
                       ───
net effective points    +30
```

The original +50 and +30 rows are never rewritten or scaled — the cap's effect is its own explicit, auditable line item. The adjustment is also clamped so it can never remove more than what this transaction proposed — even if a user's running total is somehow already past the cap, this transaction floors at 0 net contribution, and past ledger rows are never touched.

### Only one active `daily_cap` rule at a time

Enforced at the API level (`POST /rules` and `POST /rules/:id/activate` both 400 on a second concurrent active cap). The cap sums points across all rules combined for the day — no `rule_id` filter in the query — so two simultaneously active caps would each independently clamp the same total, which isn't a supported configuration.

### Idempotency

```sql
INSERT INTO transactions (...) VALUES (...)
ON CONFLICT (idempotency_key) DO NOTHING
RETURNING id
```

If this returns zero rows, the transaction already exists — rule evaluation is skipped entirely and the existing record is returned. This is enforced by Postgres's own unique constraint, not application-level dedup logic, so it holds even under concurrent duplicate requests.

### Rules are data, not code

A rule row is `{ type, config }`. The engine dispatches by type to a registered evaluator function that reads whatever config it's handed — so a new instance of an existing rule type (a different `amountPerPoint`, a new category scope) is purely an `INSERT`, zero code changes. A genuinely new rule type is the one case that requires a new evaluator function, which is a reasonable and expected boundary.

## 🗄 Data model

```
rules                          transactions
├─ id (PK, UUID)                ├─ id (PK, UUID)
├─ name                         ├─ idempotency_key (UNIQUE)
├─ type                         ├─ user_id, amount
├─ config (JSONB)               ├─ category, merchant
├─ active                       ├─ occurred_at, created_at
└─ created_at, updated_at       
        │                               │
        └──────────┐         ┌──────────┘
                    ▼         ▼
              points_ledger
              ├─ id (PK, UUID)
              ├─ rule_id (FK → rules.id)
              ├─ transaction_id (FK → transactions.id)
              ├─ user_id, points
              └─ created_at
```

- `rules` and `transactions` never reference each other directly — they're independent entities that only relate to one another through an award event.
- `points_ledger` is the only table with foreign keys, and the only place a `user_id`'s relationships live.
- Balance = `SUM(points_ledger.points) WHERE user_id = X` — always computed, never cached, never stale.

## ⚠️ Known limitations

- **Rule config isn't versioned.** Updating a rule's config only affects future transactions — past ledger rows remain correct as awarded, but there's no snapshot of "which exact config produced this row" stored on the ledger itself. A production system might add a `config_snapshot` column to freeze that at award time.
- **Migrations and seeding are combined** into one script rather than using a dedicated migration tool that tracks applied schema versions incrementally. Reasonable for this scope; not how a production system would manage schema evolution.
- **Authentication, payments, and point redemption** are explicitly out of scope per the assignment brief.

## 📁 Project structure

```
/src
  /routes        rules.js, transactions.js, users.js
  /engine        evaluators.js, processTransaction.js
  /db            pool.js, migrations/, seed.js
/scripts
  simulate.js
/frontend         React dashboard (separate app, own package.json)
```
