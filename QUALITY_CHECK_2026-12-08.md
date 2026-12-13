# LedgerX quality check — 8 December 2026 (rectification pass)

## Rectifications applied
- Removed emoji/pictograph characters from all React/JS/CSS/HTML/JSON source files; replaced previously emptied authentication/landing feature glyphs and admin navigation glyphs with named SVG icons. Replaced emoji-based icon references with named SVG icon keys; the icon component now maps semantic names only.
- Centralized financial summary calculations in `src/utils/financeCalculations.js`.
- Monthly income/expense totals now use the current calendar month's transactions when transaction records exist; recurring income/expense records are used as the fallback when there are no transactions. This avoids silently adding the same cash-flow activity twice.
- Added quarterly and fortnightly/biweekly frequency conversion and used a 365.2425-day year for daily conversion.
- Savings rate now preserves negative values when outflows exceed income rather than clipping a deficit to 0%.
- Cash balance now permits negative values so an overdraft/deficit is not silently changed to zero. Adding/deleting a transaction applies/reverses its cash movement consistently.
- Corrected the My Finances balance card to display cash balance rather than net worth.
- Fixed month selection in the six-month finance chart by setting the date to day 1 before changing months.
- Fixed investment current-value handling so a legitimate entered value of zero is not replaced by invested cost.
- Extracted loan EMI and amortisation into `src/utils/loanCalculations.js`; the schedule uses reducing-balance interest, handles zero-interest loans, detects EMIs that do not cover interest, and supports schedules up to 100 years rather than silently truncating at 60 months.
- Aligned loan totals and display fields with `outstandingBalance`, `monthlyPayment`, `monthlyEmi` and `emi` field variants.
- Capped combined goal progress at 100%, removed sample placeholder goals from the actual goals view, and included both nominal and inflation-adjusted values when scaling the projection chart.
- Disabled the postponed Plaid UI in the frontend and updated `RUN_LEDGERX.bat` to start only Vite; manual transaction entry remains available.
- Added `scripts/verify-financial-calculations.mjs` with assertions for recurring conversions, net worth, transaction precedence, negative cash flow, savings rate, EMI and amortisation.

## Automated checks completed
- `node scripts/verify-financial-calculations.mjs` — PASS.
- `node --check` — PASS for finance calculations, loan calculations, storage, auth and server JavaScript.
- TypeScript's JSX transpiler — PASS for syntax parsing of all `.jsx` files under `src`.
- Source scan for emoji/pictograph Unicode ranges — 0 hits in `.jsx`, `.js`, `.css`, `.html` and `.json` source files.
- ZIP archive integrity — checked after packaging.

## Checks not completed
- `npm ci` timed out in this environment. The project dependencies were not installed, so a real Vite production build and browser-based interaction test could not be run here. JSX syntax parsing is not a substitute for a Vite build.
- Charts were checked in source for data-driven inputs and calculation paths, but browser rendering, responsive behaviour, hover states and all click paths still require a local browser run.
- Investment values are user-entered snapshots, not live market prices or historical price feeds.
- Loan schedules estimate future reducing-balance repayments from current balance, annual interest rate and EMI; they do not reconstruct actual historical payments.
- Future projections and risk/health scores are simplified planning estimates, not guarantees, regulated assessments or financial advice.
- Plaid Sandbox remains postponed. Data is stored in browser localStorage for this frontend demo and does not sync between devices.

## Local final verification
1. Run `npm ci` (or `npm install`) in the project folder.
2. Run `npm run build`.
3. Run `npm run dev` and test transaction add/delete, goal editing, investment values, loan schedule/EMI, simulation sliders, projection assumptions, reports export and all navigation at desktop and mobile widths.
