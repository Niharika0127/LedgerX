# LedgerX — frontend handoff

## Scope of this build
- Plaid Sandbox has been postponed as agreed. No bank connection is represented as live.
- The existing React/Vite application, routes, page components, finance context, calculation utilities and local-storage workflow are retained.
- A unified premium light visual layer has been applied across the authenticated workspace: aqua/purple/lavender accents, refined surfaces, responsive spacing, consistent form controls, table styling, hover feedback, entrance motion and reduced-motion support.
- Shared page title marks and metric icons render as inline SVGs; emoji icon inputs are mapped to the SVG icon set.
- Existing page-specific forms, calculators, exports and insights remain in their respective components; this pass does not claim that every feature is independently QA-certified.

## Run
1. Install Node.js 20.19+ or 22.12+ (Vite 8 requirement).
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.
6. Run `npm run build` to create the production build.

On Windows, `RUN_LEDGERX.bat` starts the frontend after dependencies are installed.

## Data and limitations
- Financial records are stored in this browser using the existing local persistence layer. They do not sync between different computers.
- Plaid Sandbox is intentionally disabled/postponed. No Plaid credentials are included.
- Market values in the demo must be treated as sample/reference values unless the page explicitly identifies a live data source.
- This is a student project demonstration, not a production banking or investment service.

## Before professor demonstration
- Install dependencies and run `npm run build`.
- Register a demo user and enter a few income, expense, goal, investment and loan records so the pages have data to display.
- Test the key flows in the browser you will use for the demonstration.
