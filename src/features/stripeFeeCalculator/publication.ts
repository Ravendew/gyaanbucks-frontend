import { proposedBusinessCalculators } from '../../data/businessCalculatorPlan.ts';
import type {
  CalculatorPublicationCandidate,
  EducationalContentContract,
  OfficialSourceRecord,
  SeoMetadataContract,
} from '../../lib/calculatorPublishing/contracts.ts';

export const stripeFeeCanonicalRoute = '/tools/business/stripe-fee';
export const stripeFeeCanonicalUrl = `https://gyaanbucks.com${stripeFeeCanonicalRoute}`;

export const stripeFeeSeo: SeoMetadataContract = {
  title: 'Stripe Fee Calculator – Processing Fees & Net Earnings | GyaanBucks',
  description: 'Calculate Stripe card processing fees, estimate net proceeds, and work out a required charge using verified supported-country or custom rates.',
  canonicalRoute: stripeFeeCanonicalRoute,
  openGraphTitle: 'Stripe Fee Calculator – Processing Fees & Net Earnings',
  openGraphDescription: 'Estimate standard Stripe online-card fees and net proceeds for supported account countries, or enter custom pricing.',
  robots: { index: false, follow: false },
};

const exclusions = ['Connect, Billing, Invoicing, Terminal, instant payouts, disputes, refunds, alternative payment methods, and negotiated enterprise pricing are outside scope.'];
const source = (id: string, title: string, url: string, market: OfficialSourceRecord['market'], currency: OfficialSourceRecord['currency'], notes: readonly string[]): OfficialSourceRecord => ({
  id, platformOrAuthority: 'Stripe', title, url, market, currency,
  transactionOrSellerType: 'Standard online card payments', effectiveFrom: null, effectiveTo: null,
  verifiedOn: '2026-12-05', ruleVersion: `stripe-${market.toLowerCase()}-2026-12-05-v1`, notes,
  knownExclusions: exclusions, reviewStatus: 'verified-current', recommendedNextReview: '2027-03-05', supersedesSourceId: null,
});

export const stripeFeeSources: readonly OfficialSourceRecord[] = [
  source('stripe-us-pricing', 'Stripe United States pricing', 'https://stripe.com/pricing', 'US', 'USD', ['2.9% + $0.30 domestic; documented manual-entry, international-card, and currency-conversion additions.']),
  source('stripe-gb-pricing', 'Stripe United Kingdom pricing', 'https://stripe.com/gb/pricing', 'GB', 'GBP', ['Separate standard UK, premium UK, EEA, and international card rates.']),
  source('stripe-ca-pricing', 'Stripe Canada pricing', 'https://stripe.com/en-ca/pricing', 'CA', 'CAD', ['2.9% + CA$0.30 domestic with documented additions.']),
  source('stripe-au-pricing', 'Stripe Australia pricing', 'https://stripe.com/au/pricing', 'AU', 'AUD', ['1.65% + A$0.30 domestic and 3.5% + A$0.30 international; card fees include GST. Dated international rules switch to 2.8% + A$0.30 on 1 April 2027.']),
  source('stripe-au-change', 'Australia card pricing changes', 'https://support.stripe.com/questions/updates-to-card-pricing-in-australia-from-october-2026', 'AU', 'AUD', ['Domestic 1.65% from 1 October 2026; international 2.8% from 1 April 2027, plus A$0.30.']),
  source('stripe-in-cross-border', 'Additional pricing for Indian cross-border sellers', 'https://support.stripe.com/questions/additional-pricing-information-for-indian-cross-border-sellers', 'IN', 'INR', ['Foreign-currency presentment and settlement conversion are outside this INR-only estimate.']),
  source('stripe-in-pricing', 'Stripe India pricing', 'https://stripe.com/in/pricing', 'IN', 'INR', ['Visa/Mastercard and international Amex classifications verified; capped domestic debit MDR and foreign-currency presentment are excluded.']),
  source('stripe-rounding', 'Rounding rules for Stripe fees', 'https://support.stripe.com/questions/rounding-rules-for-stripe-fees', 'GLOBAL', null, ['Stripe documents rounding to the nearest currency unit, with half units rounded up.']),
  source('stripe-currencies', 'Supported currencies', 'https://docs.stripe.com/currencies', 'GLOBAL', null, ['Stripe API amounts use currency minor units; supported presets here use two-decimal currencies.']),
  source('stripe-india-tax', 'Taxes on Stripe fees for India-based businesses', 'https://support.stripe.com/questions/taxes-on-stripe-fees-for-india-based-businesses', 'IN', 'INR', ['18% GST on Stripe fees; no GST for a single card transaction up to INR 2,000.']),
  source('stripe-canada-tax', 'Taxes on Stripe fees for businesses based in Canada', 'https://support.stripe.com/questions/taxes-on-stripe-fees-for-businesses-based-in-canada', 'CA', 'CAD', ['Stripe states merchant acquiring/payment processing fees are tax-exempt in Canada.']),
  source('stripe-global-tax', 'Global taxation of Stripe fees', 'https://support.stripe.com/questions/global-taxation-of-stripe-fees', 'GLOBAL', null, ['Tax treatment can depend on account location and tax status; unsupported variable taxes are not guessed.']),
];

export const stripeFeeEducationalContent: EducationalContentContract = {
  purpose: 'Estimate standard online card processing fees and net proceeds for supported Stripe account countries, or calculate from user-supplied custom pricing.',
  intendedAudience: 'Freelancers, online sellers, agencies, and small businesses comparing a charge with the amount received after processing fees.',
  inputInstructions: ['Choose the Stripe account country, not the customer currency.', 'Choose a valid card classification and applicable surcharges.', 'Enter a gross amount for forward mode or a desired net amount for reverse mode.'],
  formula: 'Forward: fee = rounded(combined rate × gross + fixed fee), then net = gross − fee. Reverse: find the smallest minor-unit gross whose forward net reaches the target.',
  methodology: 'All money uses BigInt minor units. The engine combines applicable simple percentage components before rounding to the nearest currency minor unit, applies the fixed fee, and verifies reverse results with a bounded forward calculation.',
  workedExamples: [
    { id: 'us-100', scenario: 'US domestic $100 card payment', inputs: [{ label: 'Gross', value: '100.00', unit: 'USD' }], assumptions: ['2.9% + $0.30 standard public rate'], calculationSteps: ['$100 × 2.9% = $2.90', '$2.90 + $0.30 = $3.20', '$100 − $3.20 = $96.80'], expectedOutput: '$96.80 net proceeds', currencyOrUnit: 'USD', roundingPolicy: 'Nearest cent; half-cent rounds up.', independentlyVerified: true },
    { id: 'us-reverse-100', scenario: 'US domestic desired net $100', inputs: [{ label: 'Desired net', value: '100.00', unit: 'USD' }], assumptions: ['2.9% + $0.30 standard public rate'], calculationSteps: ['Solve initial gross estimate', 'Verify using forward fees', 'Check one cent lower does not satisfy target'], expectedOutput: '$103.30 required gross', currencyOrUnit: 'USD', roundingPolicy: 'Smallest cent amount satisfying the target.', independentlyVerified: true },
    { id: 'us-month', scenario: '100 identical US domestic $100 payments', inputs: [{ label: 'Payments', value: '100' }, { label: 'Each', value: '100.00', unit: 'USD' }], assumptions: ['Each transaction is rounded independently'], calculationSteps: ['$3.20 fee per payment × 100', '$96.80 net per payment × 100'], expectedOutput: '$320.00 fees and $9,680.00 net', currencyOrUnit: 'USD', roundingPolicy: 'Repeat the per-transaction rounded result.', independentlyVerified: true },
  ],
  resultInterpretation: ['Net proceeds are the amount after modeled processing fees, not business profit.', 'Effective fee percentage includes the fixed fee and therefore changes with transaction size.'],
  practicalUseCases: ['Quote a customer-facing price for a target receipt.', 'Estimate processing costs for identical monthly transactions.', 'Compare public standard rates with a negotiated custom rate.'],
  commonMistakes: ['Choosing a country from the charge currency rather than the Stripe account country.', 'Treating a conversion surcharge as an exchange-rate conversion.', 'Calling net proceeds profit without including other business costs.'],
  assumptions: ['Rates remain unchanged during projections.', 'Monthly transactions are identical.', 'Custom rates are supplied and verified by the user.'],
  limitations: exclusions,
  warnings: ['This independent estimator is not affiliated with or endorsed by Stripe.', 'Verify current account-specific pricing in the Stripe Dashboard before making financial decisions.'],
  faqs: [
    { id: 'formula', question: 'How are Stripe processing fees calculated?', answer: 'The supported standard model applies the verified percentage rate to the gross charge, rounds to the currency minor unit, adds any fixed fee, and subtracts the total from the gross amount.' },
    { id: 'countries', question: 'Are Stripe fees the same in every country?', answer: 'No. This calculator uses separate verified rules for the United States, United Kingdom, Canada, Australia, and India.' },
    { id: 'products', question: 'Does this include every Stripe product fee?', answer: 'No. It focuses on standard online card processing and excludes Connect, Billing, Terminal, disputes, payouts, and other listed products.' },
  ],
  officialSourceIds: stripeFeeSources.map(({ id }) => id), relatedCalculatorIds: [],
  lastUpdated: '2026-12-05', lastVerified: '2026-12-05',
};

const stripeCalculator = proposedBusinessCalculators.find(({ id }) => id === 'stripe-fee');
if (!stripeCalculator) throw new Error('Stripe fee calculator planning entry is missing.');

export const stripeFeePublicationCandidate: CalculatorPublicationCandidate = {
  calculator: stripeCalculator,
  seo: stripeFeeSeo,
  educationalContent: stripeFeeEducationalContent,
  sources: stripeFeeSources,
  publicRelatedCalculatorIds: [],
  browserValidation: 'passed',
  accessibilityValidation: 'passed',
  structuredDataValidation: 'passed',
  editorialReview: { state: 'awaiting-human-review', humanAccepted: false, acceptedAt: null, reviewerReference: null, notes: ['Automated validation cannot substitute for human editorial acceptance.'] },
  ownerApproval: { state: 'not-requested', acceptedAt: null, approvalReference: null },
};
