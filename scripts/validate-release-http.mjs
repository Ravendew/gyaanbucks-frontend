// Run with a local server already started. No external URLs are fetched.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const mode=process.argv[2]??'production';
if(!['production','preview','qa','launch'].includes(mode))throw new Error('Usage: node scripts/validate-release-http.mjs production|preview|qa|launch [port]');
const port=Number(process.argv[3]??3000);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid local port');
const origin=`http://127.0.0.1:${port}`;
const site='https://gyaanbucks.com';
const isPreview=mode==='preview'||mode==='qa';
const indexable=mode==='production'||mode==='launch';
const program=`import {publishedCalculators as c,publishedCalculatorCategories as g} from './src/data/calculatorRegistry.ts';import {businessReleasePreviewCalculators as b} from './src/data/businessReleasePreview.ts';import {proposedBusinessCalculators as p,primaryBusinessCategoryDefinitions as pg} from './src/data/businessCalculatorPlan.ts'; console.log(JSON.stringify({calculators:c.map(x=>x.route),categories:g.map(x=>x.route),general:[...c,...g].filter(x=>x.classification==='secondary-general').map(x=>x.route),business:b.map(x=>x.proposedCanonicalRoute),businessCategories:pg.filter(x=>x.id!=='freelancer-business').map(x=>x.proposedCanonicalRoute),deferred:p.filter(x=>x.implementationStatus!=='implemented').map(x=>x.proposedCanonicalRoute)}));`;
const result=spawnSync(process.execPath,['--experimental-strip-types','--disable-warning=MODULE_TYPELESS_PACKAGE_JSON','--input-type=module','-e',program],{encoding:'utf8',env:{...process.env,NODE_ENV:mode==='preview'?'development':'production',NEXT_PUBLIC_LOCAL_BUSINESS_PREVIEW:mode==='preview'?'1':'0',NEXT_PUBLIC_BUSINESS_RELEASE_MODE:mode==='qa'?'qa':mode==='launch'?'launch':'off'}});
if(result.status!==0)throw new Error(result.stderr);
const inventory=JSON.parse(result.stdout);
const routes=new Set(['/', '/tools','/categories','/blog','/about','/contact','/privacy','/terms','/disclaimer','/cookie-policy','/editorial-policy','/calculation-methodology','/corrections-policy','/how-it-works',...inventory.calculators,...inventory.categories]);
const problems=[];
if(inventory.calculators.length!==(mode==='production'?11:30)||inventory.categories.length!==(mode==='production'?5:8))problems.push('Unexpected registry count for requested mode');
const visited=new Map();const incoming=new Set();const redirects=[];const maxPages=1000;
const decode=s=>s.replace(/&amp;/g,'&').replace(/&#x2F;/gi,'/');
const tags=(html,tag)=>[...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`,'gi'))].map(m=>m[0]);
const attr=(tag,key)=>{const m=tag.match(new RegExp(`(?:^|\\s)${key}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,'i'));return m?decode(m[1]??m[2]??m[3]):null;};
function localPath(raw,base='/'){try{const u=new URL(raw,site+base);if(u.origin!==site&&u.origin!==origin)return null;if(!/^\/(?:[^?#]*)$/.test(u.pathname))return null;return u.pathname+u.search;}catch{return null;}}
async function read(path){const r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000)});return {status:r.status,headers:r.headers,html:await r.text()};}
const sitemap=await read('/sitemap.xml');if(sitemap.status!==200)problems.push('Sitemap HTTP '+sitemap.status);
const sitemapPaths=new Set([...sitemap.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>localPath(decode(m[1]))).filter(Boolean));
for(const path of sitemapPaths)routes.add(path);
for(const path of routes){if(visited.size>=maxPages){problems.push('Crawl limit reached; full crawl incomplete');break;}if(visited.has(path))continue;
 try{const r=await read(path);visited.set(path,r.status);if(r.status>=300&&r.status<400){const target=localPath(r.headers.get('location')??'',path);redirects.push({path,target,status:r.status});if(!target||target===path)problems.push(`${path}: invalid redirect`);else routes.add(target);if(sitemapPaths.has(path))problems.push(`${path}: redirect in sitemap`);continue;}
 if(r.status!==200){problems.push(`${path}: HTTP ${r.status}`);continue;}
 const h1=[...r.html.matchAll(/<h1(?:\s|>)/gi)].length;if(h1!==1)problems.push(`${path}: ${h1} H1 headings`);
 const canonical=tags(r.html,'link').filter(t=>attr(t,'rel')==='canonical').map(t=>attr(t,'href'));if(canonical.length!==1)problems.push(`${path}: expected one canonical, found ${canonical.length}`);
 if((sitemapPaths.has(path)||inventory.business.includes(path)||inventory.businessCategories.includes(path))&&canonical[0]&&localPath(canonical[0])!==path)problems.push(`${path}: sitemap/canonical mismatch`);
 const robots=tags(r.html,'meta').filter(t=>attr(t,'name')==='robots').map(t=>attr(t,'content')).join(',');if(indexable&&sitemapPaths.has(path)&&/noindex/i.test(robots+','+r.headers.get('x-robots-tag')))problems.push(`${path}: noindex in sitemap`);
 if(isPreview&&!/noindex/i.test(robots+','+r.headers.get('x-robots-tag')))problems.push(`${path}: preview indexing protection absent`);
 if(mode==='launch'&&inventory.business.includes(path)&&!/index/i.test(robots))problems.push(`${path}: explicit launch indexing metadata missing`);
 for(const a of tags(r.html,'a')){const href=attr(a,'href');if(!href||href.startsWith('#'))continue;const target=localPath(href,path);if(!target||/^\/(?:admin|api|auth)(?:\/|$)/.test(target)||/\.(?:pdf|png|jpe?g|webp|svg|ico|txt|xml|css|js)$/i.test(target))continue;incoming.add(target);routes.add(target);}
 }catch(e){problems.push(`${path}: ${e.message}`);}}
for(const path of [...inventory.calculators,...inventory.categories])if(!incoming.has(path))problems.push(`${path}: no inbound crawlable link found`);
for(const path of inventory.general)if(!sitemapPaths.has(path))problems.push(`${path}: existing indexable route missing from sitemap`);
for(const path of inventory.business){
 if(mode==='production'){const r=await read(path);if(r.status!==404)problems.push(`${path}: protected route returned ${r.status}`);}
 else if(visited.get(path)!==200)problems.push(`${path}: business route not reachable`);
 if(sitemapPaths.has(path)!==(mode==='launch'))problems.push(`${path}: unexpected sitemap inclusion for ${mode}`);
}
for(const path of inventory.businessCategories){if(sitemapPaths.has(path)!==(mode==='launch'))problems.push(`${path}: unexpected category sitemap inclusion`);if(mode==='production'&&(await read(path)).status!==404)problems.push(`${path}: protected category unexpectedly reachable`);}
if((await read('/categories/freelancer-business')).status!==404)problems.push('Deferred freelancer category unexpectedly reachable');
for(const path of inventory.deferred){const r=await read(path);if(r.status!==404)problems.push(`${path}: deferred route returned ${r.status}`);if(sitemapPaths.has(path))problems.push(`${path}: deferred route in sitemap`);}
const legacy=await read('/tools/school-admission-age-calculator');
if(legacy.status!==308||localPath(legacy.headers.get('location')??'')!=='/tools/age-calculator/school-admission-age-calculator')problems.push('Existing school admission redirect changed');
const admin=await read('/admin');if(!/noindex/i.test(admin.headers.get('x-robots-tag')??''))problems.push('Admin noindex response header missing');if(admin.status===200)problems.push('Unauthenticated /admin returned 200; verify redirect');
const report={mode,origin,calculatorCount:inventory.calculators.length,categoryCount:inventory.categories.length,crawled:visited.size,sitemapCount:sitemapPaths.size,deferredChecked:inventory.deferred.length,redirects,problems,limitations:['HTML-level checks only; no browser execution, accessibility or Core Web Vitals measurements','External links not fetched; fragment targets and duplicate titles require additional review','QA and preview deliberately exclude new calculators from sitemap; launch mode requires recorded approvals and indexable pages']};
writeFileSync(`release-http-${mode}.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(problems.length)process.exitCode=1;
