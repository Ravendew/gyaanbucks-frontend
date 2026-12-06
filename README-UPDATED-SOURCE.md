# GyaanBucks — integrated development source update (2026-12-06)

**Status: development handoff, NOT approved for production.** This is a full source snapshot based on the user's latest Codex ZIP, not merely a patch. Calculator formulas are retained. Generated caches/dependencies, Git internals and local environment secrets are intentionally excluded. No production, database or Vercel changes have been performed.

## Quick start on Windows

1. Extract this ZIP to a NEW directory (for example `G:\GyaanBucks\frontend-integrated-preview`). Do not overwrite your current project until validation is complete. Back up the existing project and uncommitted Git work separately.
2. Open PowerShell in the extracted directory. Use a supported Node.js version compatible with the existing Next.js package (the regression run used Node 22.16.0). Run `npm ci`.
3. To preview all 30 calculators in the main website locally, run:

```powershell
$env:NEXT_PUBLIC_LOCAL_BUSINESS_PREVIEW = '1'
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open `http://localhost:3000`, `/tools`, `/categories`, `/tools/business/stripe-fee`, `/tools/business/customer-lifetime-value`, and `/blog`. All 19 business paths are under `/tools/business/` with their existing planned canonical slugs. The production build ignores this preview flag. The development preview sends noindex headers and has a conspicuous notice. Do not expose this dev server publicly. The original fixture app remains available separately.

4. Stop the development server. Clear the preview flag before regression/build validation:

```powershell
Remove-Item Env:NEXT_PUBLIC_LOCAL_BUSINESS_PREVIEW -ErrorAction SilentlyContinue
npm test
npx tsc --noEmit
npm run lint
npm run build
npm audit
npm audit --omit=dev
npx next build tests/fixtures/calculator-ui-app
```

The default production registry still contains the 11 previously published tools and 5 categories. The integrated opt-in development registry contains 30 tools and 8 categories. The additional 19 tools remain awaiting editorial review. Their production requests are rejected by the development-only dynamic route guard. Existing public route paths are retained. The final production release still requires an explicit coordinated publication change (not accomplished by setting the local preview flag).

## CMS setup

Use a separate test Supabase project first. Configure `.env.local` using `.env.example`, with your actual project URL and anon/publishable key and `CMS_ALLOWED_ORIGIN=http://localhost:3000`. Do not share credentials. The service role key is not required by the application. Do not copy placeholder values into an active environment.

Review and apply migrations IN ORDER, once, to the intended database:

1. `supabase/migrations/20261205180000_blog_cms.sql` (original schema)
2. `supabase/migrations/20261206090000_cms_public_snapshot.sql` (important: restrict anonymous access to published snapshot projections)
3. `supabase/migrations/20261206100000_cms_private_media.sql` (new uploads in private bucket; published-snapshot access)

If migration 1 was already applied, do not rerun it after the subsequent migrations. The snapshot migration deliberately defaults existing published calculator relationships to empty if they were never snapshotted; review and republish the correct relationships. It does not delete editable relationship rows. Back up existing database data before migrations. No migration was applied to a live database here.

Disable public sign-up in Supabase Auth. Create an owner-approved Auth user, then associate its UUID with an active `admin_profiles` row with role `administrator`. Configure Supabase recovery redirect allowlist for `http://localhost:3000/admin/recovery/callback` and later the corresponding exact HTTPS origin. Configure Auth rate limits and abuse protection in the actual project. See `docs/cms-setup.md` for additional existing operational information and limitations.

Admin: `/admin/login`. Create an article, set title/excerpt/author, add headings, format content, insert links and upload images, select related calculators, fill SEO title/description and Save draft. Use saved draft preview before Publish snapshot. Published pages are based on the published fields, not editable drafts. A subsequent Save draft must not change the visible article or its published relationships.

New uploads are limited to 4 MB and use `/api/blog-media/<year>/<uuid.ext>` paths served through storage RLS. New draft-only media should be private; test anonymous vs administrator access before deployment. Existing legacy `blog-public` images are not made private automatically because that would break existing URLs. Review any legacy media separately. Public API image delivery is intentionally no-store; evaluate hosting limits and performance before release. Media access must be confirmed by real Supabase integration testing.

## Included improvements

- Registry-driven 30-calculator local release preview with three business categories and separate business menu.
- General and business calculator discovery, category pages, search, homepage and footer use the same active registry. Deferred tools are not included.
- 19 business feature adapters with preserved calculator components, canonical paths, noindex guard, related-tool links and selected article reverse-link slots.
- Existing general-tool shared layout and mortgage/home calculator reverse article link slots.
- Snapshot-only anonymous RPC queries, published relationship snapshots and new private media migration.
- Existing rich-text editing controls preserved (bold, italic, underline, headings, numbered/bulleted lists, links, tables, etc.); direct upload, featured image upload, media library picker and published article link picker added.
- Password recovery callback and authenticated password update form.
- Blog listing pagination, category navigation, category-related articles, updated sitemap entries, safe render-time HTML re-sanitization, unresolved business URL filtering and unique article heading anchors.
- New preview/security source-contract checks; original tests retained.

## Actual validation (this environment)

- 320 existing calculator tests: PASS.
- 7 additional runnable integration/source-contract checks: PASS.
- `npm test`: 327 passing tests and one failed-to-load CMS foundation test file, due to missing `sanitize-html` dependency. The CMS file has multiple tests which could not execute. This is NOT a clean full test run.
- Syntax parsing of 252 TypeScript/TSX files: zero syntax diagnostics at the recorded validation point. Syntax parsing is NOT TypeScript typechecking.
- Package.json/lockfile root dependency specs: match.
- Dependency installation: BLOCKED (offline cache incomplete; network retry timed out). Therefore full TypeScript typecheck, ESLint, Next.js production and fixture builds, npm audit and browser tests are NOT VERIFIED in this environment.
- Supabase migrations, RLS, password recovery, media, scheduling, actual article publish/unpublish/cache behavior and responsive UI are NOT LIVE TESTED.

Read `docs/integrated-source-validation.md` for remaining release blockers. Do not deploy this ZIP until the local build, database integration, browser and editorial checks succeed.
