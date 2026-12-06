import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { businessReleasePreviewRoutes } from '../src/data/businessReleasePreview.ts';
import { hasCompleteLaunchEvidence, isValidLaunchEvidence } from '../src/config/businessLaunchEvidence.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const run=(args,env={})=>spawnSync(process.execPath,['--experimental-strip-types','--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',...args],{encoding:'utf8',cwd:new URL('..',import.meta.url),env:{...process.env,NODE_ENV:'production',NEXT_PUBLIC_LOCAL_BUSINESS_PREVIEW:'0',NEXT_PUBLIC_BUSINESS_RELEASE_MODE:'off',...env}});
function registry(mode,env={}){
 const program=`import {publishedCalculators as c,publishedCalculatorCategories as g} from './src/data/calculatorRegistry.ts';import {businessLaunchEnabled,localBusinessQaEnabled} from './src/config/localBusinessPreview.ts';console.log(JSON.stringify({routes:c.map(x=>x.route),categories:g.map(x=>x.route),business:c.filter(x=>x.classification==='primary-business').map(x=>({id:x.id,description:x.shortDescription,links:x.relatedCalculatorIds})),launch:businessLaunchEnabled,qa:localBusinessQaEnabled}));`;
 const r=run(['--input-type=module','-e',program],{NEXT_PUBLIC_BUSINESS_RELEASE_MODE:mode,...env});assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);
}
test('optimized QA registry adds exactly 19 allowlisted calculators and three categories, preserves all legacy routes',()=>{
 const off=registry('off'),qa=registry('qa');assert.equal(off.routes.length,11);assert.equal(qa.routes.length,30);assert.equal(off.categories.length,5);assert.equal(qa.categories.length,8);assert.ok(off.routes.every(x=>qa.routes.includes(x)));assert.ok(off.categories.every(x=>qa.categories.includes(x)));assert.deepEqual(new Set(qa.business.map(x=>x.id)),new Set(Object.keys(businessReleasePreviewRoutes)));assert.equal(qa.qa,true);assert.equal(qa.launch,false);assert.equal(new Set(qa.business.map(x=>x.description)).size,19);assert.ok(qa.business.every(x=>!/(not published|not yet implemented)/i.test(x.description)));assert.ok(qa.business.every(x=>x.links.every(id=>qa.business.some(y=>y.id===id))));
});
test('launch mode fails closed without complete evidence and development flag cannot activate production',()=>{
 const r=registry('launch');assert.equal(r.launch,false);assert.equal(r.routes.length,11);assert.equal(registry('off',{NEXT_PUBLIC_LOCAL_BUSINESS_PREVIEW:'1'}).routes.length,11);
});
test('evidence validation rejects missing, invalid, placeholder, and incomplete review records',()=>{
 assert.equal(hasCompleteLaunchEvidence({}),false);assert.equal(isValidLaunchEvidence(undefined),false);
 const fixture={reviewedOn:'2026-01-01',reviewerReference:'synthetic reviewer fixture',ownerApprovedOn:'2026-01-02',ownerApprovalReference:'synthetic owner fixture',sourceReviewReference:'synthetic source fixture',browserReportReference:'synthetic browser fixture',accessibilityReportReference:'synthetic accessibility fixture',structuredDataReportReference:'synthetic schema fixture'};
 assert.equal(isValidLaunchEvidence(fixture),true);assert.equal(isValidLaunchEvidence({...fixture,reviewedOn:'2026-02-30'}),false);assert.equal(isValidLaunchEvidence({...fixture,ownerApprovedOn:'2025-01-01'}),false);assert.equal(isValidLaunchEvidence({...fixture,reviewerReference:'pending'}),false);assert.equal(hasCompleteLaunchEvidence({[Object.keys(businessReleasePreviewRoutes)[0]]:fixture}),false);
 const all=Object.fromEntries(Object.keys(businessReleasePreviewRoutes).map(id=>[id,fixture]));assert.equal(hasCompleteLaunchEvidence(all),true);assert.equal(hasCompleteLaunchEvidence({...all,'upwork-fee':fixture}),false);
});
test('all 19 actual publication contracts are evaluated; launch command exits nonzero for pending gates',()=>{
 const normal=run(['scripts/validate-business-launch.mjs']);assert.equal(normal.status,0,normal.stderr);const report=JSON.parse(normal.stdout);assert.equal(report.inventoryValid,true);assert.equal(report.candidateCount,19);assert.equal(report.ready,false);assert.equal(report.approvedCount,0);assert.deepEqual(report.metadataIssues,[]);assert.ok(report.results.every(r=>r.issues.some(i=>i.code==='human-review-missing')));assert.equal(run(['scripts/validate-business-launch.mjs','--require-ready']).status,1);
});
test('QA is noindex and Vercel-blocked, launch requires real gate; sitemap and category metadata use protected preview state',()=>{
 const config=read('next.config.ts');assert.match(config,/releaseMode === 'qa'.*VERCEL/);assert.match(config,/--require-ready/);assert.match(config,/preventIndexing \?/);assert.match(read('src/app/sitemap.ts'),/businessUnpublishedPreviewEnabled/);assert.match(read('src/app/categories/[slug]/page.tsx'),/businessUnpublishedPreviewEnabled.*index:false/);assert.match(read('src/app/tools/business/[slug]/page.tsx'),/businessLaunchEnabled \? \{index:true,follow:true\}/);assert.match(read('src/app/layout.tsx'),/trackingEnabled=\{!businessUnpublishedPreviewEnabled\}/);assert.doesNotMatch(read('src/app/layout.tsx'),/pagead2\.googlesyndication/);
});

test('actual Next config applies QA noindex header, rejects Vercel QA and rejects unapproved launch',()=>{
 const program=`import cfg from './next.config.ts';console.log(JSON.stringify({headers:await cfg.headers(),redirects:await cfg.redirects()}));`;
 const base=run(['--input-type=module','-e',program],{VERCEL:'',VERCEL_ENV:'',NEXT_PUBLIC_BUSINESS_RELEASE_MODE:'off'});assert.equal(base.status,0,base.stderr);const legacy=JSON.parse(base.stdout);assert.ok(!legacy.headers[0].headers.some(x=>x.key==='X-Robots-Tag'));
 const qa=run(['--input-type=module','-e',program],{VERCEL:'',VERCEL_ENV:'',NEXT_PUBLIC_BUSINESS_RELEASE_MODE:'qa'});assert.equal(qa.status,0,qa.stderr);const protectedConfig=JSON.parse(qa.stdout);assert.ok(protectedConfig.headers[0].headers.some(x=>x.key==='X-Robots-Tag'&&x.value.includes('noindex')));assert.deepEqual(protectedConfig.redirects,legacy.redirects);
 assert.notEqual(run(['--input-type=module','-e',program],{NEXT_PUBLIC_BUSINESS_RELEASE_MODE:'qa',VERCEL:'1',VERCEL_ENV:'preview'}).status,0);
 assert.notEqual(run(['--input-type=module','-e',program],{NEXT_PUBLIC_BUSINESS_RELEASE_MODE:'launch',VERCEL:'',VERCEL_ENV:''}).status,0);
});
