# GyaanBucks CMS setup and operations

This implementation adds a Supabase-backed editorial CMS without moving calculator definitions or calculation logic out of the repository. The production calculator publication registry remains authoritative. The 19 business calculators remain unpublished. They are available in the isolated local fixture and the explicitly enabled local development preview described in README-UPDATED-SOURCE.md.

## Required environment variables

Copy `.env.example` to `.env.local` and replace the placeholders locally:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: publishable/anonymous browser key.
- `SUPABASE_SERVICE_ROLE_KEY`: reserved for reviewed server-only maintenance. Current application code does not send it to a browser or require it for normal CMS operations.
- `CMS_ALLOWED_ORIGIN`: exact application origin, such as `http://localhost:3000` in local development and the canonical HTTPS origin in production.

Never commit `.env.local`, credentials, access tokens, database passwords, or a service-role key.

## Non-destructive database setup

1. Create or select the intended Supabase project. Do not reset an existing database.
2. Review and apply all three migrations in the order listed in README-UPDATED-SOURCE.md. Do not rerun the original schema after applying its security follow-ups.
3. Confirm that Row Level Security is enabled on every CMS table and that the legacy `blog-public` and new private `blog-media-private` storage buckets exist.
4. In Authentication settings, disable public user registration. Enable email/password sign-in only for administrators created by the owner.
5. Create an administrator in Supabase Authentication using a private administrative workflow. Copy that user's UUID and run a reviewed insert such as:

   ```sql
   insert into public.admin_profiles (id, display_name, role)
   values ('AUTH-USER-UUID', 'OWNER-APPROVED-DISPLAY-NAME', 'administrator');
   ```

   Do not insert an email address into public tables. Do not expose the Auth user UUID in public content.
6. Configure the password-recovery redirect allow-list for the exact `/admin/recovery/callback` URL. Keep public sign-up disabled.
7. Run the RLS policy checks in Supabase and manually verify that an anonymous client cannot select drafts, revisions, audit logs, administrator profiles, or draft-only relationships.

The migration is additive and uses `if not exists`/policy replacement where practical. It must still be reviewed before applying to any database that already has objects with the same names. No live database migration was executed by this local implementation.

## Local development

```powershell
Set-Location G:\GyaanBucks\frontend
npm install
npm run dev -- --hostname 0.0.0.0
```

- Website: `http://localhost:3000`
- Administrator login: `http://localhost:3000/admin/login`
- Blog: `http://localhost:3000/blog`

Without Supabase variables, calculators and public pages continue to work, `/blog` shows an honest empty state, and `/admin/login` reports that configuration is required.

## Business calculator release preview

The isolated fixture has `robots: noindex` and does not add production routes:

```powershell
npx next dev tests/fixtures/calculator-ui-app --hostname 0.0.0.0 --port 3100
```

- Desktop: `http://localhost:3100/release-preview`
- LAN Android example: `http://192.168.1.13:3100/release-preview` (only when that is still the workstation's LAN address and the firewall permits local access).

The preview registry is `src/data/businessReleasePreview.ts`. Production activation must be a separate, owner-approved publication change that assigns reviewed canonical routes and updates the production registry. Do not copy fixture paths into production.

## Editorial workflow

1. Sign in at `/admin/login` with an authorized `admin_profiles` account.
2. Create categories/tags as needed, then create an article under Blogs.
3. Use H2–H4 headings; the article title supplies the sole H1. The editor stores both structured JSON and sanitized HTML.
4. Add an author display name, excerpt, SEO fields, image alt text, and relevant calculator relationships.
5. **Save draft** changes only draft fields. A currently published snapshot stays live until **Publish snapshot** is used.
6. **Schedule** creates a published snapshot with a future eligibility timestamp. Public RLS and application queries exclude it until that time. Cache revalidation is at most five minutes; validate this behavior on the actual Vercel plan before relying on time-sensitive publication.
7. Publishing invalidates blog listing, article, homepage, and sitemap caches. Slug changes after publication create a permanent redirect record.
8. Unpublishing to draft removes public eligibility; archiving preserves the record and revision history.

Automatic local draft recovery uses the administrator's browser storage. It is not a substitute for server-side Save draft. Revision rows are written before a saved edit. The editor lists the ten latest revisions and can restore a revision into draft fields; publishing the restored draft is always a separate explicit action.

## Internal linking

- Article-to-calculator relationships store stable calculator registry IDs.
- Public articles resolve only IDs in the production-published calculator registry, so release-preview calculators cannot leak onto production pages.
- The Internal Links module reports unknown IDs and orphan published articles.
- `src/data/businessReleasePreview.ts` contains the reviewed 19-calculator relationship graph for isolated preview validation.

Calculator-to-article and category-to-article public widgets require the live database and should be acceptance-tested after Supabase setup. The schema and reverse index support those queries; do not claim live bidirectional behavior until that acceptance is complete.

## Media and security

- Uploads require an authenticated administrator, a permitted raster MIME type, a matching file signature, a randomized server filename, and a 4 MB limit for new uploads.
- SVG and executable formats are rejected.
- New media are stored in a private bucket and served through a published-snapshot-aware route. Existing legacy public image URLs are unchanged. Public article HTML is allow-list sanitized. Scripts, event handlers, unsafe schemes, arbitrary iframes, and H1 elements are removed.
- Server mutations revalidate the authenticated user and `admin_profiles`; RLS independently enforces authorization.
- Admin routes receive `X-Robots-Tag: noindex, nofollow, noarchive` from `proxy.ts` and metadata robots protection.
- Login errors are intentionally generic. Configure Supabase Auth rate limits and CAPTCHA/abuse protection appropriate to the selected plan before production.

## Vercel configuration (future owner-approved task)

Add only the required environment variables to the intended project/environment, apply the reviewed migration, set exact Auth redirect URLs, and perform anonymous/authenticated RLS acceptance tests. No DNS or Vercel setting was changed in this implementation.

## Backup and rollback

The pre-implementation backup is `G:\GyaanBucks\backups\frontend-pre-cms-20261205-174539`. Read its `RECOVERY.md` before rollback. It includes a source hash manifest, deleted-path manifest, and verified Git bundle. Recovery must preserve work created after the backup; use a separate destination and compare before replacing files. Database rollback is deliberately not automated because it could destroy editorial data—take a Supabase database backup and write a reviewed forward migration instead.

## Required manual acceptance

- Apply migration to a non-production Supabase project and test all RLS roles.
- Verify email/password login, recovery email, logout, cookie refresh, and Auth rate limits.
- Create, draft, publish, schedule, unpublish, archive, duplicate, and change a slug for real test articles.
- Verify media delivery and deletion safeguards before enabling deletion.
- Verify live bidirectional calculator/article sections and cache timing.
- Have the owner review editorial UI, legal text, author identities, and publication activation.
