# GyaanBucks Phase 5.4.5 and 5.4.6

Incremental replacement ZIP for the accepted ROI/ROAS baseline. Back up src, tests and scripts, then merge extracted folders into G:\GyaanBucks\frontend (overwrite matching files; do not delete existing directories). No new dependencies. No public routes, sitemap, ads or deployment changes.

Run `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, then `npx next build tests/fixtures/calculator-ui-app`. Start with `npx next start tests/fixtures/calculator-ui-app -p 3214 -H 0.0.0.0`.

Preview routes: /customer-lifetime-value and /customer-acquisition-cost. Default CLV: revenue $1,200, gross profit $480, ratio 6:1, affordable CAC $160, payback 6 months. Default CAC: $8,000 total cost, $80 blended CAC, $75 paid-media CAC, ratio 6:1, target budget $12,000. Subscription example: monthly $50, monthly churn 5%, margin 40% gives $1,000 revenue LTV and $400 gross profit LTV.

320 automated tests passed in reconstructed source. Full Next/React dependency installation, typechecking, lint, build, audit and browser validation not performed in this environment. Local acceptance and human editorial/owner publication approval remain required. SEO metadata, educational content, FAQ schema and planned related links included; previews noindex. No currency conversion, automatic cohort analytics, discounted LTV or platform integration. Retention is modeled through lifespan or constant churn, not a separate retention input. Paid CAC is media-only, not fully loaded channel CAC.
