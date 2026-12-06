import type { CalculatorDefinition } from '@/data/calculatorRegistry';
import type { PublicationGateResult } from '@/lib/calculatorPublishing/contracts';

export const requiredCalculatorSeoCapabilities = [
  'unique-title', 'accurate-meta-description', 'single-primary-h1',
  'clean-heading-structure', 'stable-canonical', 'self-canonical',
  'open-graph', 'twitter-metadata', 'breadcrumbs',
  'valid-applicable-structured-data', 'original-educational-content',
  'formula-methodology', 'worked-examples', 'input-output-explanations',
  'common-mistakes-and-limitations', 'useful-faqs-when-relevant',
  'contextual-internal-links', 'related-calculators',
  'official-sources-when-applicable', 'genuine-reviewed-dates',
  'mobile-first-accessibility', 'safe-share-functionality',
  'sitemap-inclusion-after-publication',
] as const;

export const requiredEditorialPublicationGates = [
  'problem-and-audience-explained', 'input-guidance', 'calculation-explanation',
  'assumptions', 'practical-examples', 'result-interpretation', 'limitations',
  'relevant-source-references', 'human-editorial-review',
  'ai-assistance-not-misrepresented', 'no-thin-or-duplicate-content',
  'no-fabricated-credentials-testimonials-or-claims',
] as const;

export const heightenedVerificationCalculatorIds = new Set([
  'self-employment-tax-1099',
  'quarterly-estimated-tax-us',
  's-corp-vs-llc-tax-savings',
  'contractor-vs-employee-salary',
  'tiktok-creator-rewards',
  'youtube-money-rpm-earnings',
  'twitch-earnings',
  'kick-streamer-earnings',
]);

export const financialAndTaxVerificationRequirements = {
  tax: [
    'applicable-tax-year', 'federal-or-state-coverage', 'filing-assumptions',
    'thresholds', 'exclusions', 'limitations', 'authoritative-government-sources',
    'qualified-review-where-required',
  ],
  platformFees: [
    'market', 'currency', 'transaction-classification', 'account-tier',
    'effective-period', 'official-platform-source', 'known-exclusions',
  ],
  creatorEarnings: [
    'estimates-not-guarantees', 'user-assumptions-distinguished-from-platform-rules',
    'effective-period', 'official-platform-source-when-rules-are-modeled',
  ],
} as const;

export function isEligibleForFuturePublication(
  calculator: CalculatorDefinition,
  publicationGate?: PublicationGateResult,
): boolean {
  return (
    calculator.lifecycleStatus === 'ready' &&
    calculator.implementationStatus === 'implemented' &&
    ['verified', 'not-applicable'].includes(calculator.ruleVerificationStatus) &&
    calculator.editorialReviewStatus === 'approved' &&
    calculator.calculationTestStatus === 'passed' &&
    calculator.route !== null &&
    publicationGate?.eligible === true
  );
}
