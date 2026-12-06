# Phase 5.4.3 / 5.4.4
Apply these replacement files after the Profit Margin / Markup update. Back up src, tests and scripts first. Merge folders; do not delete existing files. No production publication enabled.

Run `npm test` (306 tests), `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, `npx next build tests/fixtures/calculator-ui-app`.
Start `npx next start tests/fixtures/calculator-ui-app -p 3213 -H 0.0.0.0`.
Preview /roi and /break-even-roas. Default ROI: $1100 invested, $400 gain, 36.36% ROI, 16.77% annualized, $1300 target proceeds. Default ROAS: 4x, $200 modeled profit, 2.5x margin-only threshold, 3x campaign break-even, $1500 break-even revenue, $2000 target revenue, $500 maximum ad spend for target profit.

Annualized ROI assumes initial outflow and final inflow, not irregular cash-flow IRR. Reverse ROAS targets use unrounded contribution conservatively. Currency selection is not conversion. Human review and explicit publication approval required. Full dependency-based checks and browser validation not executed in packaging environment.
