import assert from 'node:assert/strict';
import {
  primaryBusinessCategoryDefinitions,
  proposedBusinessCalculators,
} from '../src/data/businessCalculatorPlan.ts';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const sitemapResponse = await fetch(`${baseUrl}/sitemap.xml`);
assert.equal(sitemapResponse.status, 200);
const sitemap = await sitemapResponse.text();
const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => new URL(match[1]).pathname,
);

assert.equal(sitemapPaths.length, 28, 'Only the four finalized Phase 3.7 information pages may expand the sitemap');
for (const path of [
  '/calculation-methodology',
  '/cookie-policy',
  '/corrections-policy',
  '/editorial-policy',
]) {
  assert(sitemapPaths.includes(path), `${path} must be in the sitemap`);
}

for (const category of primaryBusinessCategoryDefinitions) {
  assert.equal(
    sitemapPaths.includes(category.proposedCanonicalRoute),
    false,
    `${category.id} must not enter the sitemap`,
  );
  assert.equal(
    (await fetch(`${baseUrl}${category.proposedCanonicalRoute}`)).status,
    404,
    `${category.id} must not have a public placeholder`,
  );
}

for (const calculator of proposedBusinessCalculators) {
  assert.equal(
    sitemapPaths.includes(calculator.proposedCanonicalRoute),
    false,
    `${calculator.id} must not enter the sitemap`,
  );
  assert.equal(
    (await fetch(`${baseUrl}${calculator.proposedCanonicalRoute}`)).status,
    404,
    `${calculator.id} must not have a public placeholder`,
  );
}

console.log(
  JSON.stringify(
    {
      sitemapUrls: sitemapPaths.length,
      unpublishedBusinessCategories: primaryBusinessCategoryDefinitions.length,
      unpublishedBusinessCalculators: proposedBusinessCalculators.length,
      placeholderRoutesReturning404:
        primaryBusinessCategoryDefinitions.length + proposedBusinessCalculators.length,
    },
    null,
    2,
  ),
);
