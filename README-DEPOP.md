# Phase 5.1.6 — Depop Fee Calculator
Apply this incremental archive over the accepted Shopify Phase 5.1.5 frontend. Back up the current project first; merge folders and replace matching files, never delete existing folders. No dependency or production route changes.

## Verification
Official seller fee schedule and boosting policy checked 2026-12-05 (links in source). Three automatic markets US/USD, GB/GBP and AU/AUD; other eligible markets use 10% selling fee and user-entered PayPal rates in CAD/EUR/INR. Current single-item model, no historical rates, bundles, refunds, waived boosts, buyer marketplace fees or FX. For a buyer-paid Depop label, shipping is modeled as pass-through; confirm receipt. US/UK boosting model applies to new listings from 23 March 2026. Review any actual seller-funded postage and account-specific charges.

## Local checks
Run `npm test` (186 expected), `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, `npx next build tests/fixtures/calculator-ui-app`. Preview: `npx next start tests/fixtures/calculator-ui-app -p 3205 -H 0.0.0.0` then http://localhost:3205/depop. Optional Chrome CDP script `node scripts/validate-depop-fee-interactions.mjs` with Chrome remote debugging at 9222 (see script environment options). This package was tested using Node 22.16.0: 186 unit/regression tests pass. Full Next/ESLint/browser checks were not executed here (dependencies unavailable). Production remains unchanged and calculator stays unpublished pending genuine editorial and owner approval.

Default US $100 item, $50 item cost, $5 seller postage, no buyer shipping/tax/boost: $3.75 fees, $41.25 profit, 41.25% margin. Boosted: $15.75 fees, $29.25 profit. UK unboosted £100 fee £3.20; Australia unboosted A$100 fee A$2.90. For US $100 item + $10 buyer shipping + $8 buyer tax, processing is $4.34, and attributed boost is $13.20 with self-arranged shipping or $12.00 with pass-through label.
