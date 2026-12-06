# GyaanBucks pre-release source audit — 2026-12-06

Verdict: NOT READY FOR PRODUCTION. This is a limited source audit and remediation, not a completed live SEO, security or performance certification.

## Remediated
- Blog article metadata uses an absolute title (avoids duplicated brand suffix), article-specific Twitter metadata, and breadcrumb structured data.
- Blog listing and blog category metadata use published indexable content to decide indexability. Empty blog landing page excluded from sitemap.
- Sitemap reads indexable article pages in batches of 1000, bounded at 24000 articles to keep within single sitemap URL limits even with distinct categories. Larger inventories require sitemap splitting. Public CMS RPC errors currently return empty results; monitoring and outage behavior need review.
- Homepage titles use absolute metadata to avoid repeated branding.
- Privacy and cookie policy now describe Supabase CMS, admin sessions and local draft recovery; owner/legal review required.
- Removed two stale .bak source copies from full archive (local patch does not delete files).
- Added four source-level regression checks; these do not substitute for rendered metadata tests.

## Verified by inspection / tests
- Production registry remains 11 calculators / 5 categories; local opt-in preview 30 / 8. All 19 new tools still gated and noindex. No deferred tool activated.
- Google verification, analytics ID, AdSense publisher and ads.txt retained; ad slot configuration disabled. Root AdSense loader and GA4 still present (including admin/preview); actual consent and script execution not verified.
- Public CMS snapshot RPCs exclude future scheduled/draft posts; draft media policies in migration. Live RLS, access grants, auth and file isolation still need testing.
- 331 runnable tests passed (327 prior runnable plus four audit source assertions). Full suite cannot run because sanitize-html missing; npm ci --offline failed ENOTCACHED. 228 src TypeScript/TSX files parsed with zero syntax errors. No full typecheck, lint, build, dependency audit or browser tests in this run.

## Release blockers / open issues
1. Explicit approval and human editorial review for each new calculator; fee/creator rules and source dates need independent review. Production release mechanism is still development-only; implement coordinated production publication, registry, routes, homepage, metadata and sitemap, then verify all 30 routes. Do not set preview flag in production expecting publication.
2. Compare live production and Search Console URL inventory against candidate. Historical /gk/science/india route is not present in this source; verify expected status and preserve compatibility if needed. Verify redirect, canonical, status, all internal anchors and no orphan pages using actual HTTP crawler. Blog content is in Supabase, not archive; cannot inspect complete current article or SEO fields here.
3. CMS live RLS and anonymous/authenticated non-admin tests; publish/edit/unpublish/schedule, revision links, media privacy, and redirects. savePost uses separate writes (not atomic); revision and audit insert errors and redirect upsert errors not consistently checked. Category/tag management is create-only, internal link audit checks registry relationships rather than every article href, no complete media management. Admin role values editor and administrator share access by current design; review intended authorization. Category pages limit articles to 50 and need pagination for growth. Blog author type in schema not known; human author/organization verification needed.
4. Verify consent in applicable regions for GA4 and AdSense; avoid tracking admin and preview in production configuration. No guarantee of AdSense acceptance. Review legal text, unique value and genuine source attribution. Vercel Hobby is non-commercial; verify appropriate commercial plan before monetization.
5. Run local npm test (expected 337 tests if original 333 + four), npx tsc --noEmit, npm run lint, npm run build, npm audit and npm audit --omit=dev. Test rendered SEO, real mobile widths, keyboard navigation, performance (LCP/CLS/INP), and live CMS end to end. No live database, deployment or external account changes performed.

References: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap ; https://support.google.com/adsense/answer/7299563 ; https://vercel.com/docs/plans/hobby
