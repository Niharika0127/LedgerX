# LedgerX — Personal Finance Dashboard

LedgerX is a React + Vite personal-finance application with a dashboard, My Finances, goals, investments, loans, digital twin, simulation, future projection, risk centre, AI advisor, reports, timeline, settings, login, registration and onboarding.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

From the folder containing `package.json`:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). On Windows, `RUN_LEDGERX.bat` is an optional convenience launcher for the same Vite development server.

## Verification

```bash
npm run verify:finance
npm run verify:all
npm run build
```

`verify:all` runs the financial calculation assertions and checks that relative source imports resolve. A successful production build is a separate check and should be run on the target machine after installing dependencies.

## Financial calculation rules

- Recurring income and expenses are monthly fallback baselines.
- If one or more income transactions exist in the current calendar month, their sum is used for current-month income. Otherwise, recurring income is used. Expenses follow the same independent rule. This prevents a recorded expense from hiding recurring income, and vice versa.
- Cash balance changes when supported income/expense/repayment transactions are added, edited or deleted. Negative cash balances are retained rather than silently clamped to zero.
- Net worth = cash + investment current value + other asset value − recorded liabilities − outstanding loan balances.
- Monthly surplus = monthly income − monthly expenses − applicable loan payments. Savings rate = monthly surplus ÷ monthly income; a deficit can produce a negative rate.
- EMI and loan schedules use a reducing-balance estimate based on entered annual interest and monthly payment. They are not historical lender statements.
- Projection, financial-health and risk indicators are simplified planning estimates, not guarantees, regulated scores or professional financial advice.

## Data and product boundaries

- Financial records are stored in browser localStorage, scoped to the local user. They do not sync between devices and there is no shared cloud database.
- All financial information is entered manually. No bank connection is required or included in this version.
- Investment values are user-entered snapshots, not live market prices or historical market feeds.
- The local login flow is a frontend demonstration, not production-grade server authentication.

## Approved design references

- `docs/approved-dashboard-reference.webp`
- `docs/approved-six-page-reference.png`
