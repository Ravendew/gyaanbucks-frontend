# TikTok Money Calculator — Phase 5.3.2

Apply only after the accepted YouTube update. Back up src, tests and scripts, then merge the ZIP into the frontend directory; never delete existing directories. Two shared files are updated: the business plan and its regression test. The original 52 planned IDs and canonical `/tools/business/tiktok-creator-rewards` are preserved. No public route, ads, publication approval, or dependencies added.

## Validation

Run `npm test` (231 tests expected), `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, and `npx next build tests/fixtures/calculator-ui-app`. Start the preview on a free port: `npx next start tests/fixtures/calculator-ui-app -p 3208`. Open http://localhost:3208/tiktok. Production route count expected unchanged at 36; preview build expected 14 generated pages. Browser/typecheck/build require local dependencies and were not run in the packaging environment.

Default: 1,000,000 total views, 600,000 qualified views, assumed RPM 0.50 USD, sponsorship 200, affiliate 50, expenses 100. Rewards 300, revenue 550, profit 450, daily profit 15, annual profit 5400, low/high 375/525, observed RPM 0.5000 USD. Target 1000 profit needs 1,699,990 qualified views under nearest-cent rounding; estimated mode at 60% needs 2,833,317 total views. Verify Calculate, Reset, mode changes, currency changes, invalid qualified views, copy/share/CSV, keyboard navigation, mobile viewport and actual mobile device. Changing currency does not convert money.

## Sources and limits

Official TikTok Newsroom and support articles are linked in the draft. RPM and qualification share are user assumptions. No automatic country eligibility, account lookup, coins/diamonds conversion, payout thresholds, tax or settlement. Additional rewards must not overlap the RPM. Main Creator Rewards FAQ and detailed rewards page could not be opened during research; no detailed eligibility threshold is encoded. Recheck these before editorial approval. Source and human review remain separate; do not publish or deploy yet.
