import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const canonicalOrigin = 'https://gyaanbucks.com';

const fetchText = async (url, options) => {
  const response = await fetch(url, options);
  return { response, text: await response.text() };
};

const htmlDecode = (value) =>
  value
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');

const sitemap = await fetchText(`${baseUrl}/sitemap.xml`);
assert.equal(sitemap.response.status, 200);
const sitemapUrls = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => match[1],
);
assert.equal(sitemapUrls.length, 28);
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length);
assert(!sitemap.text.includes('<lastmod>'));

const pageHtml = new Map();
let structuredDataBlocks = 0;
for (const canonicalUrl of sitemapUrls) {
  const path = new URL(canonicalUrl).pathname;
  const page = await fetchText(`${baseUrl}${path}`);
  assert.equal(page.response.status, 200, `${path} must return 200`);
  pageHtml.set(path, page.text);

  const canonical = page.text.match(
    /<link[^>]+rel="canonical"[^>]+href="([^"]+)"[^>]*>/,
  )?.[1];
  assert.equal(canonical, canonicalUrl, `${path} must have a self-canonical`);

  for (const match of page.text.matchAll(
    /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    const parsed = JSON.parse(htmlDecode(match[1]));
    assert.equal(parsed['@context'], 'https://schema.org');
    structuredDataBlocks += 1;
  }
}
assert.equal(structuredDataBlocks, 41);

const internalPaths = new Set();
for (const html of pageHtml.values()) {
  for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
    const url = new URL(match[1], baseUrl);
    if (url.origin === baseUrl) internalPaths.add(url.pathname);
  }
}
for (const path of internalPaths) {
  const response = await fetch(`${baseUrl}${path}`);
  assert.equal(response.status, 200, `internal link ${path} must return 200`);
}

const redirect = await fetch(
  `${baseUrl}/tools/school-admission-age-calculator`,
  { redirect: 'manual' },
);
assert.equal(redirect.status, 308);
assert.equal(
  redirect.headers.get('location'),
  '/tools/age-calculator/school-admission-age-calculator',
);

for (const slug of ['gk', 'science', 'india']) {
  assert.equal((await fetch(`${baseUrl}/categories/${slug}`)).status, 200);
}
assert.equal(
  (await fetch(`${baseUrl}/categories/not-a-real-category`)).status,
  404,
);
for (const path of [
  '/categories/financial-calculators',
  '/categories/investment-retirement',
  '/categories/tax-salary',
  '/categories/business-calculators',
  '/categories/real-estate-construction',
  '/categories/health-fitness',
  '/categories/unit-converters',
]) {
  assert.equal((await fetch(`${baseUrl}${path}`)).status, 404, `${path} stays unpublished`);
}

const [ads, appAds, robots] = await Promise.all([
  fetchText(`${baseUrl}/ads.txt`),
  readFile(new URL('../public/app-ads.txt', import.meta.url), 'utf8'),
  fetchText(`${baseUrl}/robots.txt`),
]);
assert.equal(ads.response.status, 200);
assert.equal(ads.text.trim(), appAds.trim());
assert.equal(robots.response.status, 200);
const productionRobots = await fetchText(`${canonicalOrigin}/robots.txt`);
assert.equal(productionRobots.response.status, 200);
assert.equal(robots.text.trim(), productionRobots.text.trim());

const root = await fetch(`${baseUrl}/`);
assert.equal(root.headers.get('x-content-type-options'), 'nosniff');
assert.equal(root.headers.get('x-frame-options'), 'SAMEORIGIN');
assert.equal(root.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
assert(root.headers.has('permissions-policy'));

const production = await fetchText(canonicalOrigin);
assert.equal(production.response.status, 200);
const localRoot = pageHtml.get('/');
const extract = (html, pattern, label) => {
  const value = html.match(pattern)?.[1];
  assert(value, `${label} must be present`);
  return value;
};
const identifiers = [
  [
    /name="google-site-verification" content="([^"]+)"/,
    'Search Console verification',
  ],
  [/googletagmanager\.com\/gtag\/js\?id=([^&"']+)/, 'GA4 ID'],
  [/adsbygoogle\.js\?client=([^&"']+)/, 'AdSense publisher ID'],
];
for (const [pattern, label] of identifiers) {
  assert.equal(
    extract(localRoot, pattern, label),
    extract(production.text, pattern, label),
    `${label} must match production`,
  );
}

console.log(
  JSON.stringify(
    {
      sitemapUrls: sitemapUrls.length,
      selfCanonicals: sitemapUrls.length,
      structuredDataBlocks,
      internalLinks: internalPaths.size,
      brokenInternalLinks: 0,
      aliasRedirect: 308,
      invalidCategory: 404,
      emptyCategoryRoutes: '7/7 return 404',
      adsTxtMatchesVerifiedFile: true,
      robotsTxtMatchesProduction: true,
      securityHeadersPreserved: true,
      searchConsoleVerificationMatchesProduction: true,
      ga4IdMatchesProduction: true,
      adsenseIdMatchesProduction: true,
    },
    null,
    2,
  ),
);
