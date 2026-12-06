# GyaanBucks — Phase 5.1.5 Shopify Profit Margin Calculator

Replacement overlay for the accepted Etsy phase. Merge into the frontend directory; do not delete existing folders. Backup source, tests and scripts first.

- US automatic Basic/Grow/Advanced standard, premium and eligible third-party online rates; optional international card surcharge for Shopify Payments as sole provider. Other markets use custom rates in USD, GBP, EUR, CAD, AUD or INR. No exchange conversion.
- Monthly subscription and overhead are user-entered amounts. The default $39 is the US Basic monthly starting example, not an automatic subscription quote for other plans.
- Third-party provider eligibility, mixed-provider premiums, taxes, refunds, alternative payment types, negotiated/Plus/POS fees, FX and credits are not automatic. Enter known costs separately.
- Break-even price covers variable costs only; the separate break-even orders metric covers monthly fixed costs. Price solving holds discount, buyer tax, shipping and costs fixed and returns unavailable when the bounded rounding search cannot guarantee a solution.
- Source pricing verified 2026-12-05 via official Shopify pricing and Help Center pages, linked in the preview. Draft editorial and owner publication approvals remain pending. No public route, sitemap change or ads activation.

## Validation
`npm test` (171 passed in isolated source copy), `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, `npx next build tests/fixtures/calculator-ui-app`.

Run `npx next start tests/fixtures/calculator-ui-app -p 3204 -H 0.0.0.0` and visit http://localhost:3204/shopify. Expected default contribution $41.80, fee $3.20, monthly profit $4,141.00, annual profit $49,692.00. Switch to eligible third-party mode with default user-entered processor rate: fee $5.20.

Browser script `node scripts/validate-shopify-profit-interactions.mjs` expects a running preview and Chrome remote debugging at localhost:9222 (see preceding calculator validation scripts). TypeScript full application check, lint, Next builds and browser checks not run in the packaging environment (project dependencies unavailable); run locally. No commit, push or deployment.
