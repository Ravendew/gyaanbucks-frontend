import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(new URL(`../${path}`,import.meta.url),'utf8');
test('article metadata has an absolute title, article social metadata and breadcrumb schema',()=>{const source=read('src/app/blog/[slug]/page.tsx');assert.match(source,/title:\{absolute:/);assert.match(source,/twitter:\{card:'summary_large_image'/);assert.match(source,/buildBreadcrumbSchema\(\[/);});
test('blog listings use indexable content for indexing decisions',()=>{assert.match(read('src/app/blog/page.tsx'),/getPublishedPosts\(1,\(page-1\)\*24,true\)/);assert.match(read('src/app/blog/category/[slug]/page.tsx'),/getPublishedPostsByCategory\(slug,true\)/);assert.match(read('src/lib/cms/queries.ts'),/p_category: slug, p_indexable: indexable/);});
test('sitemap omits empty blog landing page and pages through published indexable posts',()=>{const source=read('src/app/sitemap.ts');assert.match(source,/getPublishedPosts\(1000, offset, true\)/);assert.match(source,/blogPosts.length \? \[\{url:canonicalUrl\('\/blog'\)/);});
test('CMS privacy disclosures cover authentication and draft recovery',()=>{assert.match(read('src/app/privacy/page.tsx'),/Supabase for blog content, media and administrator authentication/);assert.match(read('src/app/cookie-policy/page.tsx'),/local draft recovery storage/);});
