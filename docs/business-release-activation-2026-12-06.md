# Business release activation preparation — 2026-12-06

## Scope and modes
The existing public production inventory remains 11 calculators / 5 non-empty categories. Local QA uses the optimized Next.js production build, exposes exactly 30 calculators / 8 categories, and deliberately applies a noindex response header to every page. The new business calculators and categories stay out of the QA sitemap. QA is explicitly rejected in a Vercel environment. The development preview remains available. GA4 and the AdSense loader are suppressed only in protected local preview/QA; existing production configuration and disabled ad slots are preserved.

`NEXT_PUBLIC_BUSINESS_RELEASE_MODE` is `off` by default, `qa` for local optimized testing, or `launch` only after actual recorded approvals. The build and start configuration invokes the existing publication-contract validator for launch mode and fails closed on unresolved issues. Rebuild whenever the mode changes. Never commit or deploy a local QA build. Keep the same mode at build and start.

## Release gate evidence
`src/config/businessLaunchEvidence.ts` intentionally contains no approvals. Each of the exact 19 implemented tool IDs requires an actual human editorial reviewer reference and date, owner approval reference and date, source-review reference, browser validation report, accessibility report, and structured-data report. References must be non-sensitive record IDs, not personal information or secrets; they can be included in client source. Do not populate until the associated checks are actually completed. The existing source contracts and fee logic remain unchanged. The gate evaluates a hypothetical complete batch only for link validation; it does not mark original candidates as approved. No human or owner approval is inferred from the request to prepare this update.

`node --experimental-strip-types --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/validate-business-launch.mjs` prints the source/evidence report without network or database changes. `--require-ready` exits nonzero unless the batch is eligible. Source audit found all 19 unique metadata contracts and six Etsy GLOBAL policy reference/market-scope mismatches; resolve these through review of the official documentation and correct scope metadata before launch rather than bypassing the validator. The current launch verdict is BLOCKED. All 19 tools still need human and owner approval; 18 source contracts lack browser/accessibility/schema validation records and the new batch evidence must reflect real tests for all 19. No fee-rate re-verification has been performed in this update.

## Local test procedure
Stop the previous development server. In PowerShell, after applying this overlay:

```powershell
$env:NEXT_PUBLIC_BUSINESS_RELEASE_MODE = 'off'
npm test
npx tsc --noEmit
npm run lint
node --experimental-strip-types --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/validate-business-launch.mjs
$env:NEXT_PUBLIC_BUSINESS_RELEASE_MODE = 'qa'
npm run build
npm run start -- --hostname 127.0.0.1 --port 3200
```
Use another shell to run `node scripts/validate-release-http.mjs qa 3200`. The crawler checks 30 calculators, 8 categories, expected sitemap exclusion, noindex protection, all deferred proposal routes, legacy school-admission redirect, canonical tags, H1 counts and inbound links. Existing `production` mode means the 11-tool baseline; `launch` checks an approved 30-tool launch and business sitemap inclusion. The HTTP report is not a browser or Core Web Vitals test. If port 3200 is occupied, choose another free port consistently.

After QA, stop the server, set mode to `off`, and rebuild before any normal production run. Do not set `launch` on Vercel until all remaining gates and deployment approval are complete.

## Validation performed in sandbox
- 342 runnable tests passed, 0 failed. Six tests in the CMS foundation suite could not execute without installed `sanitize-html`. Expected local total is 348.
- TypeScript parser examined 229 source `.ts`/`.tsx` files with zero syntax diagnostics. This is not a full type check or production build.
- Actual Next config import: baseline headers preserved, QA noindex header added, Vercel QA rejected, unapproved launch rejected.
- Registry evaluation: off 11/5, QA 30/8, unapproved launch 11/5 (Next config additionally refuses the launch build).
- Full production build, HTTP crawler, browser interactions, mobile performance, authenticated database operations, storage policy validation, consent management, and Search Console checks are pending local/production evidence. No deployment, database changes, new dependencies, fee formula changes, or ads activation performed.
