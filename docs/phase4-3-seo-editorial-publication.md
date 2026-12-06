# Phase 4.3 SEO, editorial and publication standard

Verified on 2026-12-05. This is an internal operating standard, not a claim of ranking, indexing, rich-result eligibility or AdSense approval.

## Official guidance reviewed

- [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Spam policies for Google web search](https://developers.google.com/search/docs/essentials/spam-policies)
- [Guidance on generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content)
- [General structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [AdSense site readiness](https://support.google.com/adsense/answer/7299563)
- [AdSense Program policies](https://support.google.com/publisherpolicies/answer/48182)
- [Google consent management requirements](https://support.google.com/adsense/answer/13554020)

Google does not state that a site needs a particular calculator count, article count, word count, traffic threshold, keyword density or FAQ rich result. Completing a checklist does not guarantee indexing, ranking, rich results or AdSense approval. GyaanBucks planning targets are internal standards and must not be represented as Google requirements.

## Content quality and originality

Every calculator must solve its named problem through working functionality and calculator-specific educational material. Content must add original practical value, accurately explain inputs and methodology, and receive factual and human editorial review. Prohibited patterns include mass-generated filler, superficial rewrites, keyword stuffing, repeated unrelated FAQs, fake examples, invented statistics, fabricated authors or credentials, unsupported earnings claims and pages differentiated only by a keyword variation.

For complex tools, 1,500–2,500 useful words may be a planning range when justified. It is neither a publication threshold nor a Google requirement. Simple calculators may need substantially less. Automated similarity tools can assist review but cannot prove originality, human authorship or freedom from plagiarism.

## Human editorial lifecycle

`not-started` → `draft` → `awaiting-source-verification` → `awaiting-human-review` → `changes-required` or `approved`

Approval requires a real human acceptance record and date. Tests may validate the presence and consistency of that record but cannot create it, infer it or prove its truth. AI-assisted drafts remain drafts until factual verification and substantive human review are complete.

## Source verification and maintenance

Platform and statutory claims use primary official documentation where available. A source record includes market, currency, transaction or seller type, effective period when published, verification date, rule version when known, limitations, exclusions and review state. A reachable URL alone is not verification. Missing official effective dates remain `null` and are documented rather than invented.

Maintenance workflow:

1. Review the official source on the recommended review date and before any calculator release.
2. Compare market, currency, transaction class, tier, thresholds and effective period with the active rule.
3. Record changed pricing as a new version; retain the old version as historical or superseded.
4. Run independent calculation examples and boundary tests.
5. Mark missing or conflicting information for correction; do not silently substitute another market.
6. Update the genuine verification date only after an actual review.
7. Keep the calculator unpublished when current authoritative information or required review is missing.

Creator estimates must separate platform rules, user assumptions, historical examples and sponsorship scenarios. Views, reach or followers alone do not establish guaranteed earnings.

Tax tools additionally require the tax year, jurisdiction, filing assumptions, federal/state scope, applicable thresholds and brackets, official government sources, limitations and qualified review where appropriate. No statutory rules are added in Phase 4.3.

## Metadata, canonicals and structured data

Future pages use one approved `/tools/business/...` route and self-canonical. Metadata must describe implemented functionality without unsupported market or rate claims. Query inputs, filters, currencies, percentages and search variants do not create indexable pages.

Structured data must describe visible page content. BreadcrumbList, WebPage and WebApplication are supported when accurate. FAQPage is generated only from visible FAQs and is not a promise of rich-result eligibility. Ratings, reviews, prices, credentials, authors, dates and awards are never fabricated. JSON-LD is serialized with script-sensitive characters escaped.

## Educational content contract

A publication candidate covers purpose, audience, input instructions, formula, methodology, independently verified worked examples, result interpretation, practical use cases, relevant comparisons, common mistakes, assumptions, limitations, warnings, useful FAQs, official references, published related calculators and genuine update/verification dates. Optional sections are omitted when they add no value. Essential content remains server-rendered.

Worked examples record scenario, explicit inputs, assumptions, steps, expected output, currency or units and rounding. Illustrative rates are labelled synthetic. Expected answers receive an independent calculation rather than being copied solely from implementation output.

## Internal linking and categories

Only published calculators may appear in public related links. Links must be contextually useful, use natural descriptive anchors and point to canonical routes. Planned calculators remain invisible. Automated checks reject missing IDs and unpublished related targets. Each published calculator must receive at least one relevant public path from its category, directory or another published page so it is not orphaned.

The four business categories have distinct internal content requirements for purpose, audience, calculation types, selection guidance, use cases, assumptions and relevant neighboring categories. Category drafts remain non-public until useful calculators and publication approval exist.

## Publication gate

Publication requires a real implementation at the approved route, passing mathematical and browser tests, applicable verified sources, documented financial assumptions, complete metadata and educational content, valid structured data, accessibility validation, genuine human editorial approval and explicit recorded owner approval. Implementation, technical readiness, editorial acceptance and owner publication approval remain separate states. Content length alone cannot pass the gate.

Rejected candidates cannot enter search, header or mobile navigation, homepage discovery, directories, categories, related links, footer, sitemap or structured-data references.

## AdSense readiness checklist

- Unique useful content and working functionality.
- Clear navigation and valid public routes.
- No unfinished, misleading or deceptive pages.
- No ads disguised as controls, navigation or downloads.
- Privacy and legal facts confirmed by the owner.
- Genuine editorial review complete.
- Correct publisher verification and ads.txt preserved.
- Actual crawler accessibility checked after deployment.
- Applicable regional consent requirements assessed and implemented with a compliant solution before ad serving.
- Content suitability and Publisher Policy review completed.

Advertising stays disabled during Phase 4.3. No live slot IDs, blank placeholders or fake consent UI are added. The checklist does not guarantee approval.

## Search Console and analytics release checks

After an approved deployment, review sitemap submission, URL inspection, index coverage, Google-selected canonical, crawl errors, search impressions, clicks, queries, country distribution, mobile usability and Core Web Vitals where available. Local sitemap inclusion is not proof of indexing. Analytics must never receive calculator revenue, expense, tax or other sensitive input values.

## Phase 5 per-calculator workflow

1. Confirm search intent and the approved canonical route.
2. Research authoritative sources and applicable rules.
3. Define supported markets, features, inputs and outputs.
4. Implement and independently test calculation logic.
5. Integrate Phase 4.1 UI components.
6. Add accurate result explanations and independently checked examples.
7. Prepare original calculator-specific educational content.
8. Add metadata, canonical and justified structured data.
9. Test mobile, desktop, keyboard and accessibility behavior.
10. Complete source verification and genuine human editorial review.
11. Record technical and editorial readiness separately.
12. Obtain explicit owner publication approval.

The first planned implementation is Stripe Fee Calculator in Phase 5.1. No Stripe page or fee rule is created by Phase 4.3.
