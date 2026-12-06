# Phase 5.4.1 and 5.4.2 — Profit Margin and Markup

Combined overlay for the accepted Creator Final Pair update. Back up src, tests and scripts; merge this ZIP into the existing frontend root (do not delete folders). No new packages or production routes. Planned inventory increases from 53 to 55. The current six-tool E-Commerce shortlist is not the entire inventory.

Run npm test (293 expected), npx tsc --noEmit, npm run lint, npm run build, npm audit, npm audit --omit=dev, and npx next build tests/fixtures/calculator-ui-app. Then npx next start tests/fixtures/calculator-ui-app -p 3212 -H 0.0.0.0. Preview /profit-margin and /markup. Both remain noindex, unpublished, and gated by human review and owner approval. Public discovery must remain unchanged.

Default cost 100, sales 150, operating expenses 15, other expenses 5: gross 50, operating 35, modeled net 30; margins 33.33%, 23.33%, 20.00%. Markup 50.00%. Target mode at 40% gives margin price 166.67 or markup price 140.00. Target uses upward cent rounding. Zero denominators return unavailable. Other expenses can include tax but no tax computation is performed. All amounts must use one currency. No FX or live data. No automatic accounting classification.

Reconstructed the accepted source from prior uploaded base and overlays; calculation/regression tests executed in Linux with Node 22.16.0. Full Next build, ESLint, TypeScript typechecking, dependency audit and browser/device checks require local installed dependencies. No commit, push or deployment.
