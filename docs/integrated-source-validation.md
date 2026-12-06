# Integrated source handoff: outstanding acceptance

This update preserves the latest uploaded Codex implementation and extends it; it is not a production-completion certificate. The original master prompt includes features which remain incomplete or unverified.

## Mandatory validation before deployment

- Install actual dependencies, execute the full test suite, resolve any TypeScript, lint, dependency security and Next.js build problems, including the fixture build.
- Confirm the 19 dev-only business paths return 404 in a production build even if the preview variable is set. Check all original indexed routes, retained historical routes, sitemap and canonical metadata. Confirm production ads remain disabled and Google verification, GA4, publisher ID and ads.txt are unchanged.
- Run desktop/mobile browser tests at the requested widths, real Android/iOS where possible, keyboard access, sticky menu positioning, search and editor accessibility. Source inspection is not sufficient for visual acceptance.
- Apply the three migrations to a non-production Supabase project in sequence. Verify anonymous direct table reads cannot reveal drafts, published rows' editable fields, revisions, or mutable draft relationships. Verify RPCs return only snapshot fields for eligible articles. Verify expired/unpublished/scheduled content and images; test unauthenticated/unauthorized admin access and mutations. Exercise upload, draft edit, publication, relationship changes, preview, redirects and unpublish. Check that public articles and private media cannot be served from stale cached responses.
- Verify actual password recovery emails and callback, secure password update, Supabase registration disabled, Auth rate limits and anti-abuse protection. Configure exact redirect URLs. Review environment secrets separately.
- Review content editor usability and article rendering with nested lists, tables, image sizes and long headings. Confirm copy/paste formatting and autosave recovery in browsers. The current local recovery mechanism is browser-only and does not save draft edits to the database automatically.
- Complete editorial/legal/consent review and independent advanced SEO/AdSense audit. No search ranking or AdSense approval is guaranteed.

## Known feature limitations against the original broad CMS prompt

The existing admin has create/edit, save draft, publish snapshot, schedule, archive/unpublish, duplicate, saved preview and revision restore source paths. It does not implement every requested CMS feature. In particular, fully transactional publication/revision/relationship writes and slug-reservation conflict handling across all states require further database integration and concurrency review. Tag assignment and advanced taxonomy editing, explicit manual related-post management, permanent delete workflows, comprehensive broken-link/orphan audit, media deletion/replacement/usage management, image resize/captions, full responsive preview, font-size controls, callout/CTA blocks and safe YouTube embeds need further completion or verification. Existing metadata is not yet an advanced SEO audit; custom Open Graph overrides and complete author-type/breadcrumb schema review remain. Category pages show selected calculator relationships; an independent article-category-to-calculator-category mapping is not yet implemented. The sitemap article query is limited to 1000 results, category queries to 50; larger sites need pagination/sitemap partitioning. Scheduling uses database eligibility timestamps plus cache revalidation; no live scheduling SLA was verified. Existing legacy public media remain public. The new private-media authorization design requires real database tests. No production activation is authorized by this ZIP.

## Decisions without explicit user guidance

Development-only integrated preview instead of changing production publication controls; new private bucket rather than breaking legacy public URLs; 4 MB media size limit; retaining the existing package versions and lockfile; excluding generated build outputs and local secrets from the archive. No actual production database or hosting account was modified.
