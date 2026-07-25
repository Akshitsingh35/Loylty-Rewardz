# Points Accrual Engine

A small Node.js + Express backend for loyalty points accrual. Rules are stored in Postgres and the engine evaluates each transaction against active rules. A user's current balance is never stored directly; it is derived from the `points_ledger` audit trail.

## Setup

1. Install dependencies:
   ```bash
   cd "Loylty Rewardz"
   npm install
   ```

2. Create the Postgres database if it does not exist:
   ```bash
   createdb loyalty_rewardz
   ```

3. Configure Postgres connection by setting `DATABASE_URL`, or use the default connection string:
   ```bash
   export DATABASE_URL="postgres://postgres:postgres@localhost:5432/loyalty_rewardz"
   ```

   If your Postgres user or password differ, update the URL accordingly.

4. Run the seed script:
   ```bash
   npm run seed
   ```

5. Start the server:
   ```bash
   npm start
   ```

The server listens on `http://localhost:3000` by default. It serves the API only — the dashboard lives in `frontend/`
and runs as its own dev server (see below).

## Frontend dashboard

A React admin dashboard lives in `frontend/` (Vite + React Router + Tailwind CSS v4) and talks to the backend via
its API — no backend behavior is changed by it.

Run both servers in two terminals:

```bash
# Terminal 1 — backend (port 3000)
cd "Loylty Rewardz"
npm start

# Terminal 2 — frontend (port 5173)
cd "Loylty Rewardz/frontend"
npm install   # first time only
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api/*` requests to `http://localhost:3000` (stripping the
`/api` prefix), so the frontend can use relative paths without hardcoding the backend port, and so the proxy doesn't
collide with the SPA's own client-side routes (`/rules`, `/transactions`, `/users`).

The dashboard has four pages:

- **Overview** — active rule count, an example user's balance/points-today, and recent ledger activity. The backend
  has no cross-user aggregate endpoint, so "today's totals" are scoped to a single user you can change, rather than
  faked.
- **Rules** — create/edit/activate/deactivate rules, with the `daily_cap` single-active-rule guard surfaced inline.
- **Transactions** — send a mock transaction and see which rules fired, plus a live simulator that fires randomized
  transactions for a chosen user to watch a balance accrue.
- **Users** — look up a user's balance and full ledger history, sortable by time, with cap-adjustment rows flagged.

## Seed data

The seed script inserts a few example rules:

- Flat-rate rule: `1 point per ₹100 spent`
- Daily cap rule: `1,000 points per user per day`

### Seeded rules

Running the seed script creates:
- **Flat rate** — 1 point per ₹100 (any transaction)
- **Dining bonus** — 1 point per ₹50 (category = "dining", stacks with the flat rate above)
- **Fuel bonus** — 1 point per ₹33 (category = "fuel", stacks with the flat rate above)
- **Daily cap** — 1,000 points per user per day (applies across all rules combined, not per-rule)

Example: a ₹350 transaction with `category: "dining"` earns 3 points from the flat rate (350/100) plus 7 points from the dining bonus (350/50) = 10 points total, logged as two separate ledger rows.

## API Endpoints

### Rule management

- `POST /rules`
- `PATCH /rules/:id`
- `POST /rules/:id/activate`
- `POST /rules/:id/deactivate`
- `GET /rules?active=true`

### Transactions

- `POST /transactions`

### Ledger / balance

- `GET /users/:id/balance`
- `GET /users/:id/history`

## Transaction simulator

Run the simulator while the server is running:

```bash
npm run simulate
```

It sends randomized transactions to `POST /transactions` and prints the response.

## Key design decisions

### Stacking + capping

- Every active earning rule is evaluated for a transaction.
- Positive award values from all earning rules accumulate into `proposedTotal`.
- Cap rules are evaluated separately and never modify the original earning rule values.
- If a cap rule would reduce the net award, the system inserts an additional negative ledger row for that cap rule.
- This keeps the ledger auditable: each rule's contribution is visible, and the cap's effect is an explicit adjustment line item.

Example:

- `flat_rate` awards `+50`
- `dining_bonus` awards `+30`
- proposed total = `80`
- user has `970` points already today
- daily cap is `1000`
- allowed remaining = `30`
- cap adjustment row = `-50`

Net effective points = `+30`, but the ledger still contains the original `+50` and `+30` awards.

### Single active daily_cap rule constraint

- Only one `daily_cap` rule may be active at a time; this is enforced at the API level (`POST /rules` and `POST /rules/:id/activate` both return `400` if a second `daily_cap` rule would become active).
- This is because the cap applies to the user's total points across *all* rules combined for the day, not per-rule — see the `SUM(points) ... WHERE user_id = $1 AND created_at >= $2` query in `processTransaction.js`, which has no `rule_id` filter. Multiple simultaneously active `daily_cap` rules would each independently try to clamp the same combined total, which is not a supported/tested configuration.

### Idempotency guarantee

- Each transaction includes an `idempotencyKey`.
- The server inserts the transaction with `ON CONFLICT (idempotency_key) DO NOTHING`.
- If the transaction already exists, rule evaluation is skipped and the existing record is returned.
- The full process is wrapped in a Postgres transaction, so a crash cannot leave a transaction without ledger entries or vice versa.

### Data model

- `rules`: stores rule definitions and config blobs.
- `transactions`: stores submitted transactions once.
- `points_ledger`: stores one ledger row per rule application, including negative adjustments for caps.

The balance is derived as `SUM(points)` over `points_ledger` because it is fully auditable and avoids stale cached balances.

### Known limitation

Updating a rule affects only future transactions. Existing ledger rows remain unchanged.
