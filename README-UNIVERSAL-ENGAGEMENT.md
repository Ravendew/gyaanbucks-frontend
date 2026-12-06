# Phase 5.3.4 — Universal Engagement Rate Calculator

Replacement package for the accepted Phase 5.3.3 baseline. Merge files into `G:\GyaanBucks\frontend`; do not remove existing folders. Back up the current working tree first. No dependency changes.

Preview: `npx next build tests/fixtures/calculator-ui-app` then `npx next start tests/fixtures/calculator-ui-app -p 3210` and open http://localhost:3210/engagement-rate.

Validation: `npm test` (258/258 passed in the reconstructed baseline), `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`. Full dependency-based build, lint and browser validation were not run in the packaging environment. Syntax transpilation passed. Expected unchanged main build: 36 pages; fixture build: 16 pages.

Default: A 3%, B 4%, +1 percentage point, +33.33% relative, pooled 3.31%, A target gap 1000, B gap 0. Reset clears results. Switch denominator and enter fresh exposure counts. Single mode ignores B. Try invalid zero denominator and verify errors, copy/share/CSV, and mobile 320/390px and desktop widths. Compare matching actions and reporting periods; pooled exposure counts are not unique people. No universal engagement benchmarks or platform account retrieval. No platform rules are modeled, so official rate verification is not applicable.

Canonical remains /tools/business/influencer-engagement-rate. Not published; no main app route, no discovery or sitemap additions. Human editorial review and explicit publication approval still required. No deployment.
