# GyaanBucks — phases 5.3.5 and 5.3.6

Combined replacement package. Back up src, tests and scripts before overlaying these files on the accepted Universal Engagement (258-test) baseline. Do not delete existing folders. No package or production routes changed.

## Validation
Run npm test (277 expected), npx tsc --noEmit, npm run lint, npm run build, npm audit, npm audit --omit=dev, and npx next build tests/fixtures/calculator-ui-app. Start preview with npx next start tests/fixtures/calculator-ui-app -p 3211 -H 0.0.0.0. Visit /tiktok-engagement and /instagram-money. Verify Calculate, Reset, mode switching, invalid inputs, Copy, Share and CSV, at desktop and mobile sizes. Production should remain 36 generated pages and 28 sitemap URLs; preview should generate 18 pages. Both public proposed canonical routes must remain unavailable.

TikTok default: total 3000, follower 3%, views 4%, reach 6%, share rate 0.13%, follower target 4000, view target 3000. Public mode: total 2800, views 3.73%.

Instagram default: quote $1100, commission $110, contribution $840, monthly revenue $4600, expenses $1140, profit $3460, annual profit $41520, five deals for $4000 target. All rates are user assumptions. No live account lookup, automatic payout estimates, FX, tax or verified market pricing. Source records describe platform context, not proprietary formulas. Human editorial and owner publication approvals remain pending.

Container validation: 277 tests passed. Full dependency-based typecheck, lint, Next.js build and browser tests not run in this environment.
