import assert from 'node:assert/strict';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const canonicalOrigin = 'https://gyaanbucks.com';
const pages = [
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/disclaimer',
  '/cookie-policy',
  '/editorial-policy',
  '/calculation-methodology',
  '/corrections-policy',
];

const htmlByPath = new Map();
for (const path of pages) {
  const response = await fetch(`${baseUrl}${path}`);
  assert.equal(response.status, 200, `${path} returns 200`);
  const html = await response.text();
  htmlByPath.set(path, html);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, `${path} has one H1`);
  assert(html.includes(`rel="canonical" href="${canonicalOrigin}${path}"`), `${path} canonical`);
  assert.equal((html.match(/"@type":"BreadcrumbList"/g) ?? []).length, 1, `${path} breadcrumb schema`);
  assert(
    /Last updated:\s*(?:<!-- -->)?4 December 2026/.test(html),
    `${path} actual update date`,
  );
  assert(!html.includes('aria-label="Advertisement"'), `${path} has no advertisement DOM`);
}

const contact = htmlByPath.get('/contact');
assert(contact.includes('mailto:support@gyaanbucks.com?subject=GyaanBucks%20website%20feedback'));
assert(!contact.includes('<form'));

const privacy = htmlByPath.get('/privacy');
for (const disclosure of ['Google Analytics', 'AdSense', 'Vercel', 'loveMusicPlayed']) {
  assert(privacy.includes(disclosure), `Privacy discloses ${disclosure}`);
}
const cookie = htmlByPath.get('/cookie-policy');
assert(cookie.includes('No fake consent banner'));
assert(cookie.includes('advertising is globally disabled'));
const methodology = htmlByPath.get('/calculation-methodology');
assert(methodology.includes('Verified platform-fee rule records may be prepared and tested before publication'));
const editorial = htmlByPath.get('/editorial-policy');
assert(editorial.includes('does not claim that every existing paragraph has received independent human editorial review'));

const root = await fetch(`${baseUrl}/`).then((response) => response.text());
assert(!root.includes('Platform &amp; Marketplace Fees'));
assert(!root.includes('Creator &amp; Social Media Economy'));
for (const path of [
  '/tools', '/categories', '/about', '/contact', '/editorial-policy',
  '/calculation-methodology', '/corrections-policy', '/privacy', '/terms',
  '/disclaimer', '/cookie-policy',
]) {
  assert(root.includes(`href="${path}"`), `Footer includes ${path}`);
  assert.equal((await fetch(`${baseUrl}${path}`)).status, 200, `Footer destination ${path}`);
}
assert(root.includes('href="mailto:support@gyaanbucks.com"'));

console.log(JSON.stringify({
  informationPages: `${pages.length}/9 return 200`,
  canonicals: `${pages.length}/9 self-referencing`,
  breadcrumbSchemas: `${pages.length}/9 valid presence`,
  footerDestinations: '11/11 internal routes return 200',
  contactMechanism: 'verified mailto, no inactive form',
  adsOnProtectedPages: false,
  plannedBusinessFooterLeakage: false,
}, null, 2));
