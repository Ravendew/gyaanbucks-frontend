import { proposedBusinessCalculators } from '../../data/businessCalculatorPlan.ts';
import { paypalOfficialUrls, paypalExclusions } from '../../data/paypalFeeRules.ts';
import type { CalculatorPublicationCandidate, EducationalContentContract, OfficialSourceRecord, SeoMetadataContract } from '../../lib/calculatorPublishing/contracts.ts';
export const paypalFeeCanonicalRoute = '/tools/business/paypal-goods-services-fee';
export const paypalFeeCanonicalUrl = `https://gyaanbucks.com${paypalFeeCanonicalRoute}`;
export const paypalFeeSeo: SeoMetadataContract = {
  title: 'PayPal Goods & Services Fee Calculator | GyaanBucks', description: 'Estimate PayPal seller fees, net receipts and required gross payments for supported markets, including US Goods & Services and custom pricing.', canonicalRoute: paypalFeeCanonicalRoute,
  openGraphTitle: 'PayPal Goods & Services Fee Calculator', openGraphDescription: 'Calculate payment fees, net receipts and reverse estimates using supported PayPal commercial rates.', robots: { index: false, follow: false },
};
const markets = [['US','United States','USD'],['GB','United Kingdom','GBP'],['CA','Canada','CAD'],['AU','Australia','AUD'],['IN','India','USD']] as const;
export const paypalFeeSources: readonly OfficialSourceRecord[] = markets.map(([market,name,currency]) => ({
  id: `paypal-${market.toLowerCase()}-merchant`, platformOrAuthority: 'PayPal', title: `PayPal ${name} merchant fees`, url: paypalOfficialUrls[market], market, currency,
  transactionOrSellerType: 'Standard commercial receipt', effectiveFrom: null, effectiveTo: null, verifiedOn: '2026-12-05', ruleVersion: null, notes: ['See commercial transaction rates, sender-region additions and fixed fees in the received currency.'], knownExclusions: paypalExclusions, reviewStatus: 'verified-current', recommendedNextReview: '2027-03-05', supersedesSourceId: null,
}));
export const paypalFeeEducationalContent: EducationalContentContract = {
  purpose: 'Estimate commercial receipt fees and reverse gross amounts using supported public PayPal merchant schedules or custom rates.', intendedAudience: 'Freelancers, merchants and online sellers estimating receipts before other charges.',
  inputInstructions: ['Choose the recipient account market.', 'Select the actual payment type and sender region.', 'Enter a gross or target net amount in the displayed receipt currency.', 'Choose optional identical monthly transactions.'],
  formula: 'Fee = rounded(gross × percentage / 100) + fixed fee; net = gross − fee.', methodology: 'BigInt minor-unit arithmetic with a nearest-minor-unit half-up estimate for non-negative fees. Reverse results are checked by forward calculation.',
  workedExamples: [
    { id: 'us-goods', scenario: 'US direct domestic Goods & Services receipt', inputs: [{label:'Gross',value:'100.00',unit:'USD'}], assumptions:['2.99% with no fixed fee'], calculationSteps:['100 × 0.0299 = 2.99','100 − 2.99 = 97.01'], expectedOutput:'USD 97.01 net', currencyOrUnit:'USD', roundingPolicy:'Nearest cent', independentlyVerified:true },
    { id: 'us-checkout', scenario: 'US domestic Checkout receipt', inputs:[{label:'Gross',value:'100.00',unit:'USD'}], assumptions:['3.49% plus USD 0.49'], calculationSteps:['3.49 + 0.49 = 3.98','100 − 3.98 = 96.02'], expectedOutput:'USD 96.02 net', currencyOrUnit:'USD', roundingPolicy:'Nearest cent', independentlyVerified:true },
    { id: 'uk-eea', scenario: 'UK standard receipt from EEA sender', inputs:[{label:'Gross',value:'100.00',unit:'GBP'}], assumptions:['2.9% + 1.29% plus GBP 0.30; no separate service agreement'], calculationSteps:['4.19 + 0.30 = 4.49','100 − 4.49 = 95.51'], expectedOutput:'GBP 95.51 net', currencyOrUnit:'GBP', roundingPolicy:'Nearest penny', independentlyVerified:true },
  ],
  resultInterpretation:['Net is receipt after modeled fees, before tax, conversion and withdrawals.','Effective percentage includes any fixed fee.'], practicalUseCases:['Estimate receipts for a quote.','Compare direct Goods & Services and Checkout where applicable.','Budget repeated transactions.'], commonMistakes:['Using the sender market instead of recipient market.','Applying Checkout fixed fees to US direct Goods & Services.','Confusing received currency with bank settlement currency.'], assumptions:['Identical transactions and unchanged pricing during projections.','Nearest-minor-unit rounding is an estimator convention.'], limitations:paypalExclusions, warnings:['Independent calculator; not affiliated with PayPal.','Check your account agreement and actual fee statement.'],
  faqs:[
    {id:'us-rate',question:'What is the US Goods & Services fee?',answer:'The public direct Send/Receive Goods and Services rate is 2.99% for domestic transactions. Checkout is a different product with a different rate and fixed fee.'},
    {id:'international',question:'Do international receipts cost more?',answer:'Generally yes under the supported public schedules. The sender region determines the applicable addition; India supports international payments only.'},
    {id:'reverse',question:'How much should I charge to receive a target amount?',answer:'Select Required charge, enter the target receipt, and calculate. The engine checks the smallest sufficient gross under its documented rounding convention.'},
    {id:'fx',question:'Does the result include exchange conversion or tax?',answer:'No. The estimate excludes currency conversion, taxes on fees, withdrawal costs and other exceptional charges. India receipts are estimated in USD before INR settlement.'},
    {id:'custom',question:'Can I use a different rate from my PayPal agreement?',answer:'Yes. Custom pricing uses your entered percentage and fixed fee instead of the public preset. It is not a verified PayPal rate.'},
    {id:'projection',question:'Are monthly and annual fees guaranteed?',answer:'No. They multiply the rounded result for one identical receipt and assume rates do not change.'},
  ], officialSourceIds:paypalFeeSources.map(s=>s.id), relatedCalculatorIds:[], lastUpdated:'2026-12-05', lastVerified:'2026-12-05',
};
const calculator = proposedBusinessCalculators.find(c=>c.id==='paypal-goods-services-fee');
if (!calculator) throw new Error('PayPal plan missing');
export const paypalFeePublicationCandidate: CalculatorPublicationCandidate = { calculator, seo:paypalFeeSeo, educationalContent:paypalFeeEducationalContent, sources:paypalFeeSources, publicRelatedCalculatorIds:[], browserValidation:'not-started', accessibilityValidation:'not-started', structuredDataValidation:'not-started', editorialReview:{state:'awaiting-human-review',humanAccepted:false,acceptedAt:null,reviewerReference:null,notes:['Human review required.']},ownerApproval:{state:'not-requested',acceptedAt:null,approvalReference:null} };
