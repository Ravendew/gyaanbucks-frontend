import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sanitizeArticleHtml, isSafePublicUrl, normalizeSlug } from '../src/lib/cms/security.ts';
import { businessReleasePreviewCalculators, businessCalculatorRelationships, businessReleasePreviewRoutes } from '../src/data/businessReleasePreview.ts';
import { publishedCalculators } from '../src/data/calculatorRegistry.ts';

test('article sanitizer removes executable content and unsafe URLs',()=>{
  const clean=sanitizeArticleHtml('<h1>Wrong</h1><h2 onclick="evil()">Safe</h2><script>alert(1)</script><a href="javascript:alert(1)">bad</a><a href="/tools">good</a><img src="data:text/html,bad">');
  assert.doesNotMatch(clean,/<script|onclick|javascript:|data:/i);
  assert.doesNotMatch(clean,/<h1/i);
  assert.match(clean,/href="\/tools"/);
});

test('URL and slug validation rejects protocol-relative and executable URLs',()=>{
  assert.equal(isSafePublicUrl('/blog/guide'),true);assert.equal(isSafePublicUrl('//evil.example'),false);assert.equal(isSafePublicUrl('javascript:alert(1)'),false);assert.equal(isSafePublicUrl('https://stripe.com'),true);
  assert.equal(normalizeSlug('  ROI & Profit Guide! '),'roi-profit-guide');
});

test('release preview contains exactly the 19 implemented unpublished calculators',()=>{
  assert.equal(businessReleasePreviewCalculators.length,19);
  assert.equal(new Set(businessReleasePreviewCalculators.map(item=>item.id)).size,19);
  for(const calculator of businessReleasePreviewCalculators){assert.equal(calculator.published,false);assert.equal(calculator.route,null);assert.ok(calculator.previewRoute.startsWith('/'));}
});

test('business relationship IDs and preview routes are valid and non-self-referential',()=>{
  const ids=new Set(Object.keys(businessReleasePreviewRoutes));
  for(const [source,targets] of Object.entries(businessCalculatorRelationships)){assert.ok(ids.has(source));assert.ok(targets.length>=2&&targets.length<=3);for(const target of targets){assert.ok(ids.has(target),`${source} -> ${target}`);assert.notEqual(source,target);}}
});

test('production registry has no unpublished business preview route',()=>{
  const productionRoutes=new Set(publishedCalculators.map(item=>item.route));
  for(const calculator of businessReleasePreviewCalculators)assert.equal(productionRoutes.has(calculator.proposedCanonicalRoute),false);
});

test('CMS migration enables RLS and protects draft visibility',()=>{
  const sql=fs.readFileSync(new URL('../supabase/migrations/20261205180000_blog_cms.sql',import.meta.url),'utf8');
  for(const table of ['admin_profiles','blog_posts','blog_categories','blog_tags','blog_post_tags','blog_calculator_links','blog_related_posts','blog_revisions','blog_redirects','media_assets','admin_audit_logs'])assert.match(sql,new RegExp(`alter table public\\.${table} enable row level security`));
  assert.match(sql,/status = 'published' and published_at <= now\(\)/);
  assert.match(sql,/public\.is_cms_admin\(\)/);
  assert.doesNotMatch(sql,/service_role\s*=|eyJ[a-zA-Z0-9_-]{20}/);
});
