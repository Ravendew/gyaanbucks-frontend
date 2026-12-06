# GyaanBucks Phase 5.3.1 — YouTube Money, RPM & Earnings Calculator

Apply this incremental ZIP to the frontend after accepted Amazon FBA phase 5.1.7. Merge directories; do not delete existing files. This patch contains new feature files, one registry update, matching regression expectation update, one new isolated preview page, unit tests and a Chrome CDP test script. Existing calculators and platform fee records remain unchanged. No production route, sitemap entry, publication approval, ad activation or dependency change.

## Validation

Executed on reconstructed accepted baseline: npm test — 216/216 passed (201 previous + 15 new), TypeScript transpilation syntax check on changed TS/TSX — 0 errors. Node syntax check for browser script passed. Full typecheck, lint, production/fixture builds and real Chrome testing not executed here because Next/React project dependencies are not installed. Execute locally:

```powershell
npm test
npx tsc --noEmit
npm run lint
npm run build
npm audit
npm audit --omit=dev
npx next build tests/fixtures/calculator-ui-app
npx next start tests/fixtures/calculator-ui-app -p 3207 -H 0.0.0.0
```

Preview: http://localhost:3207/youtube . Expected production pages 36; preview pages 13. To execute optional Chrome validation, start Chrome with remote debugging port 9222 and a separate user-data-dir, then in another terminal run `node scripts/validate-youtube-earnings-interactions.mjs`. Optional env BASE_URL, CDP_ORIGIN, SCREENSHOT_DIR. Browser script checks viewport, labels, SEO, calculate, change mode, validation, reset and action control presence; manual copy/share/CSV verification is still needed.

## Default independent example
100,000 long-form views × $4 RPM / 1000 = $400; 1,000,000 engaged Shorts views × $0.05 RPM / 1000 = $50. External sponsorship $200, affiliate $50, expenses $100. Monthly revenue $700; profit $600 before tax; daily average $20 (30 days); annual profit $7200. Sensitivity ±25% of platform rates only gives $487.50 and $712.50 monthly profit. Long-form target views 199,999 and Shorts target engaged views 8,999,900 separately for $1000 monthly profit, with other revenue held constant, under nearest-minor-unit rounding. Net CPM mode illustrative 75,000 ad impressions × $6 assumed net CPM /1000 ×55% = $247.50; monthly profit $447.50. Gross advertiser CPM cannot be substituted for this net revenue base.

All rates are user assumptions, not typical country payouts. No FX or tax, channel data, eligibility engine or direct Shorts pool payout. Announced Feb 1 2027 policy changes disclosed; do not treat projections as guarantees. Human editorial review and owner publication approval remain blocked. No public route should appear until explicit release.
