import assert from 'node:assert/strict';
import test from 'node:test';
import { proposedBusinessCalculators } from '../src/data/businessCalculatorPlan.ts';
import { publishedCalculators } from '../src/data/calculatorRegistry.ts';
import { isEligibleForFuturePublication } from '../src/config/calculatorPublication.ts';
import {
  businessCalculatorSearchIntentPlan,
  businessCategoryEditorialRequirements,
  validateSearchIntentPlan,
} from '../src/internal/businessCalculatorSeoPlan.ts';
import {
  claimsGoogleDoesNotMake,
  officialGoogleGuidance,
  officialGuidanceVerificationDate,
} from '../src/internal/officialGuidance.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorBreadcrumbData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  filterPublishedRelatedCalculators,
  safeJsonLd,
  validateEducationalContent,
  validateMetadataCollection,
  validateOfficialSource,
  validatePublicationCandidate,
  validateSeoMetadata,
  validateStructuredData,
  validateTableOfContents,
} from '../src/lib/calculatorPublishing/index.ts';

const seo = {
  title: 'Synthetic Fee Fixture | GyaanBucks',
  description: 'Test-only metadata for a synthetic fee fixture.',
  canonicalRoute: '/tools/business/synthetic-fee-fixture',
  openGraphTitle: 'Synthetic Fee Fixture',
  openGraphDescription: 'Test-only synthetic calculator metadata.',
  robots: { index: false, follow: false },
};

const source = {
  id: 'synthetic-source',
  platformOrAuthority: 'Synthetic Fixture Authority',
  title: 'Synthetic test rule documentation',
  url: 'https://example.test/synthetic-rule',
  market: 'US',
  currency: 'USD',
  transactionOrSellerType: 'synthetic-test-transaction',
  effectiveFrom: null,
  effectiveTo: null,
  verifiedOn: '2026-12-05',
  ruleVersion: 'fixture-v1',
  notes: ['Test-only data; not a real platform rule.'],
  knownExclusions: ['All production use.'],
  reviewStatus: 'verified-current',
  recommendedNextReview: '2027-01-05',
  supersedesSourceId: null,
};

const educationalContent = {
  purpose: 'Demonstrate the publication contract without publishing a calculator.',
  intendedAudience: 'Automated fixture reviewers.',
  inputInstructions: ['Enter the clearly labelled synthetic amount and rate.'],
  formula: 'net = amount - synthetic fee',
  methodology: 'Use deterministic minor-unit arithmetic from the Phase 4.2 fixture.',
  workedExamples: [{
    id: 'synthetic-example',
    scenario: 'A test-only transaction.',
    inputs: [{ label: 'Amount', value: '100.00', unit: 'USD' }],
    assumptions: ['The rate is illustrative and not a platform price.'],
    calculationSteps: ['Apply the synthetic fixture rate.', 'Subtract the synthetic fee.'],
    expectedOutput: 'A deterministic synthetic net amount.',
    currencyOrUnit: 'USD',
    roundingPolicy: 'Currency minor units, half away from zero.',
    illustrativeRateDisclosure: 'The rate is synthetic and not verified platform pricing.',
    independentlyVerified: true,
  }],
  resultInterpretation: ['Treat the output only as fixture evidence.'],
  practicalUseCases: ['Validate reusable UI and publication contracts.'],
  comparisonTables: [{
    id: 'synthetic-table', caption: 'Synthetic scenarios', columns: ['Scenario', 'Meaning'],
    rows: [['Fixture', 'Not production pricing']],
  }],
  commonMistakes: ['Do not treat the fixture as a platform rule.'],
  assumptions: ['All values are test-only.'],
  limitations: ['The fixture is never a public calculator.'],
  warnings: ['No real-world pricing is represented.'],
  faqs: [{ id: 'fixture-faq', question: 'Is this a real fee rule?', answer: 'No. It is synthetic test content.' }],
  officialSourceIds: ['synthetic-source'],
  relatedCalculatorIds: ['mortgage-calculator', 'stripe-fee'],
  lastUpdated: '2026-12-05',
  lastVerified: '2026-12-05',
};

test('official guidance records use current official Google URLs without invented guarantees', () => {
  assert.equal(officialGuidanceVerificationDate, '2026-12-05');
  assert.equal(officialGoogleGuidance.length, 9);
  for (const guidance of officialGoogleGuidance) {
    const url = new URL(guidance.url);
    assert.equal(url.protocol, 'https:');
    assert(['developers.google.com', 'support.google.com'].includes(url.hostname));
    assert.equal(guidance.verifiedOn, officialGuidanceVerificationDate);
  }
  assert(claimsGoogleDoesNotMake.some((claim) => claim.includes('word count')));
  assert(claimsGoogleDoesNotMake.some((claim) => claim.includes('AdSense approval')));
});

test('search-intent plan covers the revised 56 without fabricated keyword metrics', () => {
  assert.equal(businessCalculatorSearchIntentPlan.length, 56);
  assert.deepEqual(validateSearchIntentPlan(), []);
  assert.equal(new Set(businessCalculatorSearchIntentPlan.map(({ calculatorId }) => calculatorId)).size, 56);
  assert.equal(new Set(businessCalculatorSearchIntentPlan.map(({ proposedCanonicalRoute }) => proposedCanonicalRoute)).size, 56);
  assert(businessCalculatorSearchIntentPlan.every(({ keywordResearch }) => keywordResearch.status === 'unavailable'));
  assert.equal(Object.keys(businessCategoryEditorialRequirements).length, 4);
  const youtube = businessCalculatorSearchIntentPlan.find(({ calculatorId }) => calculatorId === 'youtube-money-rpm-earnings');
  assert(youtube.potentialOverlap.some((note) => note.includes('comprehensive')));
});

test('metadata generation creates one canonical and matching social URLs without meta keywords', () => {
  assert.deepEqual(validateSeoMetadata(seo), []);
  const metadata = buildCalculatorMetadata(seo);
  assert.equal(metadata.metadataBase.toString(), 'https://gyaanbucks.com/');
  assert.equal(metadata.alternates.canonical, 'https://gyaanbucks.com/tools/business/synthetic-fee-fixture');
  assert.equal(metadata.openGraph.url, 'https://gyaanbucks.com/tools/business/synthetic-fee-fixture');
  assert.equal('keywords' in metadata, false);
  assert.throws(() => buildCalculatorMetadata({ ...seo, canonicalRoute: '/tools/business/fixture?amount=10' }));
  assert(validateMetadataCollection([seo, { ...seo, canonicalRoute: '/tools/business/another-fixture' }]).some((error) => error.includes('Duplicate metadata title')));
});

test('structured-data helpers remain semantic and escape script-content injection', () => {
  const breadcrumb = buildCalculatorBreadcrumbData([
    { name: 'Home', path: '/' },
    { name: 'Synthetic fixture', path: seo.canonicalRoute },
  ]);
  const webpage = buildCalculatorWebPageData({ name: seo.title, description: seo.description, canonicalRoute: seo.canonicalRoute });
  const application = buildCalculatorApplicationData({ name: seo.title, description: seo.description, canonicalRoute: seo.canonicalRoute });
  const faq = buildFaqData([{ id: 'safe', question: 'Can </script> escape?', answer: 'No <script>alert(1)</script>.' }]);
  for (const schema of [breadcrumb, webpage, application, faq]) assert.deepEqual(validateStructuredData(schema), []);
  const serialized = safeJsonLd(faq);
  assert.equal(serialized.includes('<'), false);
  assert.equal(serialized.includes('</script>'), false);
  assert(JSON.parse(serialized));
  assert(validateStructuredData({ '@context': 'https://schema.org', '@type': 'WebPage', aggregateRating: {} }).length > 0);
});

test('educational contract validates examples, tables and table-of-contents targets', () => {
  assert.deepEqual(validateEducationalContent(educationalContent), []);
  assert.deepEqual(validateTableOfContents(
    [{ id: 'methodology', label: 'Methodology' }, { id: 'examples', label: 'Examples' }],
    ['methodology', 'examples'],
  ), []);
  assert(validateTableOfContents([{ id: 'missing', label: 'Missing' }], ['methodology']).length > 0);
  const incomplete = { ...educationalContent, workedExamples: [{ ...educationalContent.workedExamples[0], inputs: [] }] };
  assert(validateEducationalContent(incomplete).some((error) => error.includes('incomplete')));
});

test('source validation distinguishes missing effective dates from fabricated dates', () => {
  assert.deepEqual(validateOfficialSource(source), []);
  assert(validateOfficialSource({ ...source, verifiedOn: null }).some((error) => error.includes('genuine verification date')));
  assert(validateOfficialSource({ ...source, effectiveFrom: '2026-02-30' }).some((error) => error.includes('real ISO date')));
});

test('publication gate rejects Stripe without human review, owner approval, and published related links', () => {
  const stripe = proposedBusinessCalculators.find(({ id }) => id === 'stripe-fee');
  const candidate = {
    calculator: stripe,
    seo: { ...seo, canonicalRoute: stripe.proposedCanonicalRoute },
    educationalContent,
    sources: [source],
    publicRelatedCalculatorIds: ['mortgage-calculator', 'paypal-goods-services-fee'],
    browserValidation: 'not-started',
    accessibilityValidation: 'not-started',
    structuredDataValidation: 'not-started',
    editorialReview: { state: 'awaiting-human-review', humanAccepted: false, acceptedAt: null, reviewerReference: null, notes: [] },
    ownerApproval: { state: 'not-requested', acceptedAt: null, approvalReference: null },
  };
  const result = validatePublicationCandidate(candidate, [...publishedCalculators, ...proposedBusinessCalculators]);
  assert.equal(result.eligible, false);
  for (const code of ['human-review-missing', 'owner-approval-missing', 'unpublished-related-link']) {
    assert(result.issues.some((issue) => issue.code === code));
  }
  assert.equal(isEligibleForFuturePublication(stripe, result), false);
});

test('publication gate can pass only an explicitly ready synthetic candidate with recorded approvals', () => {
  const planned = proposedBusinessCalculators.find(({ id }) => id === 'stripe-fee');
  const calculator = {
    ...planned,
    id: 'synthetic-fixture',
    title: 'Synthetic Fixture',
    route: seo.canonicalRoute,
    proposedCanonicalRoute: seo.canonicalRoute,
    lifecycleStatus: 'ready',
    implementationStatus: 'implemented',
    ruleVerificationStatus: 'verified',
    editorialReviewStatus: 'approved',
    calculationTestStatus: 'passed',
  };
  const candidate = {
    calculator,
    seo: { ...seo, robots: { index: true, follow: true } },
    educationalContent: { ...educationalContent, relatedCalculatorIds: ['mortgage-calculator'] },
    sources: [source],
    publicRelatedCalculatorIds: ['mortgage-calculator'],
    browserValidation: 'passed',
    accessibilityValidation: 'passed',
    structuredDataValidation: 'passed',
    editorialReview: {
      state: 'approved', humanAccepted: true, acceptedAt: '2026-12-05',
      reviewerReference: 'synthetic-test-acceptance', notes: ['Fixture only.'],
    },
    ownerApproval: {
      state: 'approved', acceptedAt: '2026-12-05', approvalReference: 'synthetic-test-approval',
    },
  };
  const result = validatePublicationCandidate(candidate, [...publishedCalculators, calculator]);
  assert.deepEqual(result, { eligible: true, issues: [] });
  assert.equal(isEligibleForFuturePublication(calculator, result), true);
});

test('public related-calculator filtering never exposes planned entries', () => {
  const filtered = filterPublishedRelatedCalculators(
    ['mortgage-calculator', 'stripe-fee', 'missing'],
    [...publishedCalculators, ...proposedBusinessCalculators],
  );
  assert.deepEqual(filtered.map(({ id }) => id), ['mortgage-calculator']);
});
