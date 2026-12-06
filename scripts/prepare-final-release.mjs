// Local-only release evidence recorder. No deployment, network, database or advertising changes.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { candidates } from './business-release-candidates.mjs';
import { validatePublicationCandidate } from '../src/lib/calculatorPublishing/validation.ts';
import { businessReleasePreviewCalculators } from '../src/data/businessReleasePreview.ts';
const flags=['--experimental-strip-types','--disable-warning=MODULE_TYPELESS_PACKAGE_JSON'];
const qaPath='release-browser-qa.json', qualityPath='release-final-quality.json';
const load=p=>JSON.parse(readFileSync(p,'utf8'));
const qa=load(qaPath), quality=load(qualityPath);
const assert=(condition,message)=>{if(!condition)throw new Error(message);};
const profiles=['desktop','android','iphone','tablet','small-mobile'];
assert(qa.checks===1464&&qa.results.length===qa.checks&&qa.failures===0&&qa.results.every(r=>r.status==='pass')&&qa.calculatorCount===30&&qa.categoryCount===8,'Browser report must be the successful 30-calculator QA report.');
assert(quality.accessibility.length===159&&quality.accessibility.every(r=>r.violations.length===0)&&quality.errors.length===0,'Final quality report contains confirmed failures or incomplete scan coverage.');
assert(quality.performance.length===60&&quality.performance.every(r=>Number.isFinite(r.cls)&&r.cls<=.1),'Performance evidence missing or CLS target failed.');
assert(candidates.length===19&&new Set(candidates.map(c=>c.calculator.id)).size===19,'Unexpected calculator inventory.');
for(const c of candidates){const path=c.calculator.proposedCanonicalRoute;
 for(const profile of profiles)for(const name of ['navigation','layout','metadata-schema','calculate-reset','invalid-input','runtime-errors'])assert(qa.results.some(r=>r.path===path&&r.profile===profile&&r.name===name&&r.status==='pass'),`Missing ${profile} ${name}: ${path}`);
 for(const profile of profiles.slice(0,3)){assert(qa.results.some(r=>r.path===path&&r.profile===profile&&r.name==='accessibility'&&r.status==='pass'),`Missing accessibility: ${path} ${profile}`);assert(quality.accessibility.some(r=>r.path===path&&r.profile===profile&&r.violations.length===0),`Missing quality accessibility: ${path} ${profile}`);}
}
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const ref=p=>`${p} sha256:${sha(p)}`;
const target=businessReleasePreviewCalculators.map(x=>({...x,route:x.proposedCanonicalRoute,published:true}));
// Validate actual non-approval contracts before allowing any review recording.
for(const source of candidates){const planned=target.find(x=>x.id===source.calculator.id);const proposed={...source,calculator:{...source.calculator,route:source.calculator.proposedCanonicalRoute,lifecycleStatus:'ready'},seo:{...source.seo,robots:{index:true,follow:true}},publicRelatedCalculatorIds:planned.relatedCalculatorIds,browserValidation:'passed',accessibilityValidation:'passed',structuredDataValidation:'passed'};const issues=validatePublicationCandidate(proposed,target).issues.filter(i=>!['human-review-missing','owner-approval-missing'].includes(i.code));assert(!issues.length,`${source.calculator.id}: ${JSON.stringify(issues)}`);}
const lines=['# GyaanBucks — final editorial review','', 'Review the 19 actual calculator contracts below, compare with the rendered QA pages and applicable official sources. This document is not a human approval or a new live fee verification.','',`Browser evidence: ${ref(qaPath)}`,`Quality evidence: ${ref(qualityPath)}`,'','Automated coverage: all five profiles navigation/layout/schema/calculation/invalid-input/runtime; three accessibility profiles per business tool. Manual contrast, real-device performance and Google rich-result eligibility are not certified by these tests.',''];
for(const c of candidates){const e=c.educationalContent;lines.push(`## ${c.calculator.id}`,`QA page: http://localhost:3200${c.calculator.proposedCanonicalRoute}`,`SEO: ${c.seo.title}`,c.seo.description,'',`Purpose: ${e.purpose}`,`Audience: ${e.intendedAudience}`,`Formula: ${e.formula}`,`Methodology: ${e.methodology}`,'','Inputs:',...e.inputInstructions.map(x=>'- '+x),'','Examples:',...e.workedExamples.flatMap(x=>[ `- ${x.scenario}`, ...x.inputs.map(i=>`  - ${i.label}: ${i.value} ${i.unit}`), ...x.assumptions.map(v=>`  - Assumption: ${v}`),...x.calculationSteps.map(v=>`  - ${v}`),`  - Expected: ${x.expectedOutput}`]),'','Interpretation:',...e.resultInterpretation.map(x=>'- '+x),'','Common mistakes:',...e.commonMistakes.map(x=>'- '+x),'','Assumptions and limitations:',...[...e.assumptions,...e.limitations,...e.warnings].map(x=>'- '+x),'','FAQs:',...e.faqs.map(x=>`- ${x.question} — ${x.answer}`),'','Source links (dates are existing source records, not fresh verification):',...Array.from(new Set(c.sources.map(x=>`${x.title}: ${x.url} (recorded verification: ${x.verifiedOn??'not recorded'})`))).map(x=>'- '+x),...(c.sources.length?[]:['- No platform-specific rates in this contract; check mathematical definitions and user assumptions.']),'','- [ ] Human reviewed actual page, calculations, examples, limitations, sources and remaining accessibility observations; approved for publication.','');}
mkdirSync('docs',{recursive:true});writeFileSync('docs/final-editorial-review.md',lines.join('\n'));
console.log('19/19 source contracts and recorded browser evidence verified. Review: docs/final-editorial-review.md');
if(!process.argv.includes('--approve')){console.log('No approvals recorded. Run with --approve only after actual human review of every calculator and owner approval.');process.exit(0);}
const rl=createInterface({input:process.stdin,output:process.stdout});
let reviewer, confirmation;try{reviewer=(await rl.question('Non-sensitive human review record ID (e.g. your internal review ticket): ')).trim();confirmation=(await rl.question('Only if you have completed all 19 reviews, checked applicable sources and manual accessibility, and approve publication, type APPROVE ALL 19: ')).trim();}finally{rl.close();}
assert(reviewer.length>=3&&!/^(pending|todo|n\/a|placeholder|example)$/i.test(reviewer),'Valid review record ID required.');assert(confirmation==='APPROVE ALL 19','Approval not recorded.');
const today=new Date().toISOString().slice(0,10);const record=Object.fromEntries(candidates.map(c=>[c.calculator.id,{reviewedOn:today,reviewerReference:reviewer,ownerApprovedOn:today,ownerApprovalReference:`${reviewer}: explicit owner approval`,sourceReviewReference:`${reviewer}: human review of applicable sources and content`,browserReportReference:ref(qaPath),accessibilityReportReference:`${ref(qualityPath)}; manual review ${reviewer}`,structuredDataReportReference:ref(qaPath)}]));
const path='src/config/businessLaunchEvidence.ts',old=readFileSync(path,'utf8');
assert(old.includes('= {};'),'Existing approval records present; refusing to overwrite.');
const replacement=old.replace('= {};',`= ${JSON.stringify(record,null,2)};`);const backup=`docs/businessLaunchEvidence.before-approval-${Date.now()}.txt`;copyFileSync(path,backup);
try{writeFileSync(path,replacement);const result=spawnSync(process.execPath,[...flags,'scripts/validate-business-launch.mjs','--require-ready'],{encoding:'utf8'});assert(result.status===0,`Launch gate rejected: ${result.stdout} ${result.stderr}`);writeFileSync('docs/final-launch-gate.json',result.stdout);console.log('Launch gate PASS — 19/19 approved. Local evidence recorded. No deployment performed.');}catch(e){writeFileSync(path,old);throw e;}
