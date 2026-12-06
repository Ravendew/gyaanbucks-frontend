// Read-only diagnostic: run against a running local optimized QA server.
import { chromium, webkit, devices } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const port=Number(process.argv[2]??3200); assert(Number.isInteger(port)&&port>0&&port<=65535);
const origin=`http://127.0.0.1:${port}`;
const prior=JSON.parse(readFileSync('release-browser-qa.json','utf8'));
assert.equal(prior.failures,0,'Complete baseline browser QA first');
assert.equal(prior.origin,origin);
const paths=[...new Set(prior.results.filter(r=>r.name==='navigation').map(r=>r.path))];
assert.equal(paths.length,53);assert(paths.every(p=>p.startsWith('/')&&!p.startsWith('//')));
const profiles=[['desktop',chromium,{viewport:{width:1440,height:900}}],['android',chromium,devices['Pixel 7']],['iphone',webkit,devices['iPhone 13']]];
const accessibility=[],performance=[],errors=[];
const limitations=['Axe incomplete results require human review; not WCAG certification.','Local synthetic timings, no network throttling or field Core Web Vitals; no INP measurement.','CLS sampled before user interaction; LCP observed during a short initial-load window.'];
const save=()=>writeFileSync('release-final-quality.json',JSON.stringify({origin,accessibility,performance,errors,limitations},null,2));
for(const [profile,engine,options] of profiles){
 const browser=await engine.launch();try{
 for(const path of paths){
 const context=await browser.newContext({...options,reducedMotion:'reduce'});try{
 const page=await context.newPage();const response=await page.goto(origin+path,{waitUntil:'load',timeout:30000});assert.equal(response?.status(),200);
 const a=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 const summarize=r=>({id:r.id,impact:r.impact,help:r.help,helpUrl:r.helpUrl,nodes:r.nodes.map(n=>({target:n.target,html:n.html,failureSummary:n.failureSummary,checks:[...n.any,...n.all,...n.none].map(c=>({id:c.id,message:c.message,data:c.data}))}))});
 accessibility.push({profile,path,violations:a.violations.map(summarize),incomplete:a.incomplete.map(summarize)});
 }catch(e){errors.push({profile,path,stage:'accessibility',message:e.message});}finally{await context.close();save();}
 }
 }finally{await browser.close();}
 console.log(`${profile}: accessibility diagnostics collected`);
}
const sample=paths.filter(p=>['/','/tools','/categories','/about','/tools/mortgage-calculator','/tools/business/stripe-fee','/tools/business/etsy-fee-profit','/tools/business/youtube-money-rpm-earnings','/blog'].includes(p)||p.startsWith('/blog/how-much-'));
const browser=await chromium.launch();try{
 for(const [profile,options] of [['desktop',{viewport:{width:1440,height:900}}],['android',devices['Pixel 7']]])for(const path of sample)for(let run=1;run<=3;run++){
 const context=await browser.newContext(options);try{
 await context.addInitScript(()=>{window.__gbMetrics={lcp:null,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__gbMetrics.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});}catch{}try{let start=0,last=0,sum=0;new PerformanceObserver(l=>{for(const e of l.getEntries()){if(e.hadRecentInput)continue;if(!sum||e.startTime-last>1000||e.startTime-start>5000){start=e.startTime;sum=0;}sum+=e.value;last=e.startTime;window.__gbMetrics.cls=Math.max(window.__gbMetrics.cls,sum);}}).observe({type:'layout-shift',buffered:true});}catch{window.__gbMetrics.cls=null;}});
 const page=await context.newPage();const response=await page.goto(origin+path,{waitUntil:'load',timeout:30000});assert.equal(response?.status(),200);await page.waitForTimeout(2500);
 const metrics=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];const resources=performance.getEntriesByType('resource');return {...window.__gbMetrics,ttfbMs:n.responseStart,domContentLoadedMs:n.domContentLoadedEventEnd,loadMs:n.loadEventEnd,resourceCount:resources.length,resourceTransferBytes:resources.reduce((s,r)=>s+r.transferSize,0),documentTransferBytes:n.transferSize};});
 performance.push({profile,path,run,...metrics});
 }catch(e){errors.push({profile,path,run,stage:'performance',message:e.message});}finally{await context.close();save();}
 }
}finally{await browser.close();}
console.log(JSON.stringify({accessibilityRuns:accessibility.length,confirmedViolations:accessibility.reduce((s,r)=>s+r.violations.length,0),performanceRuns:performance.length,errors:errors.length,report:'release-final-quality.json'},null,2));
if(errors.length||accessibility.some(r=>r.violations.length))process.exitCode=1;
