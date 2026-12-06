// No network or database writes. Validates real source contracts and recorded evidence.
import { businessReleasePreviewCalculators } from '../src/data/businessReleasePreview.ts';
import { businessLaunchEvidence, isValidLaunchEvidence, hasCompleteLaunchEvidence } from '../src/config/businessLaunchEvidence.ts';
import { validatePublicationCandidate } from '../src/lib/calculatorPublishing/validation.ts';
import { validateMetadataCollection } from '../src/lib/calculatorPublishing/metadata.ts';
import { stripeFeePublicationCandidate } from '../src/features/stripeFeeCalculator/publication.ts';
import { paypalFeePublicationCandidate } from '../src/features/paypalFeeCalculator/publication.ts';
import { ebayPublicationCandidate } from '../src/features/ebayFeeCalculator/publication.ts';
import { etsyPublicationCandidate } from '../src/features/etsyFeeCalculator/publication.ts';
import { shopifyPublicationCandidate } from '../src/features/shopifyProfitCalculator/publication.ts';
import { depopPublicationCandidate } from '../src/features/depopFeeCalculator/publication.ts';
import { amazonPublicationCandidate } from '../src/features/amazonFbaCalculator/publication.ts';
import { youtubePublicationCandidate } from '../src/features/youtubeEarningsCalculator/publication.ts';
import { tiktokPublicationCandidate } from '../src/features/tiktokMoneyCalculator/publication.ts';
import { instagramPublicationCandidate } from '../src/features/instagramEngagementCalculator/publication.ts';
import { universalPublicationCandidate } from '../src/features/universalEngagementCalculator/publication.ts';
import { tiktokEngagementPublicationCandidate } from '../src/features/tiktokEngagementCalculator/publication.ts';
import { instagramMoneyPublicationCandidate } from '../src/features/instagramMoneyCalculator/publication.ts';
import { pricingPublication } from '../src/features/profitPricingCalculator/publication.ts';
import { returnPublication } from '../src/features/returnCalculator/publication.ts';
import { economicsPublication } from '../src/features/customerEconomics/publication.ts';
const candidates = [stripeFeePublicationCandidate,paypalFeePublicationCandidate,ebayPublicationCandidate,etsyPublicationCandidate,shopifyPublicationCandidate,depopPublicationCandidate,amazonPublicationCandidate,youtubePublicationCandidate,tiktokPublicationCandidate,instagramPublicationCandidate,universalPublicationCandidate,tiktokEngagementPublicationCandidate,instagramMoneyPublicationCandidate,pricingPublication('margin').candidate,pricingPublication('markup').candidate,returnPublication('roi').candidate,returnPublication('roas').candidate,economicsPublication('clv').candidate,economicsPublication('cac').candidate];
const ids = new Set(businessReleasePreviewCalculators.map(x=>x.id));
const candidateIds = new Set(candidates.map(x=>x.calculator.id));
const inventoryValid = candidates.length===19 && ids.size===19 && candidateIds.size===19 && [...ids].every(id=>candidateIds.has(id));
// Hypothetical complete batch is used only for relationship validation. It is not a published registry.
const target = businessReleasePreviewCalculators.map(x=>({...x,route:x.proposedCanonicalRoute,published:true}));
const results = candidates.map(source=>{
  const id=source.calculator.id;
  const planned=target.find(x=>x.id===id);
  const evidence=businessLaunchEvidence[id];
  const recorded=isValidLaunchEvidence(evidence);
  const candidate={...source,
    calculator:{...source.calculator,route:source.calculator.proposedCanonicalRoute,lifecycleStatus:'ready',editorialReviewStatus:recorded?'approved':source.calculator.editorialReviewStatus,lastReviewedDate:recorded?evidence.reviewedOn:null},
    seo:{...source.seo,robots:{index:true,follow:true}},
    publicRelatedCalculatorIds:planned?.relatedCalculatorIds??[],
    ...(recorded?{browserValidation:'passed',accessibilityValidation:'passed',structuredDataValidation:'passed',editorialReview:{state:'approved',humanAccepted:true,acceptedAt:evidence.reviewedOn,reviewerReference:evidence.reviewerReference,notes:[evidence.sourceReviewReference]},ownerApproval:{state:'approved',acceptedAt:evidence.ownerApprovedOn,approvalReference:evidence.ownerApprovalReference}}:{}),
  };
  const gate=validatePublicationCandidate(candidate,target);
  return {id,recordedEvidence:recorded,eligible:recorded&&gate.eligible,issues:gate.issues};
});
const metadataIssues=validateMetadataCollection(candidates.map(x=>x.seo));
const ready=inventoryValid&&hasCompleteLaunchEvidence()&&!metadataIssues.length&&results.every(x=>x.eligible);
console.log(JSON.stringify({ready,inventoryValid,candidateCount:candidates.length,approvedCount:results.filter(x=>x.eligible).length,metadataIssues,results,limitations:'Recorded evidence is supplied by actual reviewers; this validator does not perform browser, accessibility, live fee or human reviews.'},null,2));
if(process.argv.includes('--require-ready')&&!ready)process.exitCode=1;
