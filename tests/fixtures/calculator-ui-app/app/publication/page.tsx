import type { Metadata } from 'next';
import {
  AssumptionsPanel,
  CalculatorCard,
  CalculatorFAQ,
  CalculatorPageLayout,
  CalculatorSection,
  FormulaPanel,
  RelatedCalculators,
  ResultCard,
  SourceReferences,
  TableOfContents,
} from '../../../../../src/components/calculators';
import { proposedBusinessCalculators } from '../../../../../src/data/businessCalculatorPlan.ts';
import { publishedCalculators } from '../../../../../src/data/calculatorRegistry.ts';
import {
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  filterPublishedRelatedCalculators,
  safeJsonLd,
  validatePublicationCandidate,
  type EducationalContentContract,
  type SeoMetadataContract,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

const seo: SeoMetadataContract = {
  title: 'Synthetic Publication Fixture | GyaanBucks',
  description: 'An isolated noindex fixture for the calculator SEO and editorial publication architecture.',
  canonicalRoute: '/tools/business/synthetic-publication-fixture',
  openGraphTitle: 'Synthetic Publication Fixture',
  openGraphDescription: 'Test-only SEO and editorial architecture evidence.',
  robots: { index: false, follow: false },
};

export const metadata: Metadata = buildCalculatorMetadata(seo);

const content: EducationalContentContract = {
  purpose: 'Demonstrate complete educational structure without publishing a business calculator.',
  intendedAudience: 'Developers and reviewers validating the internal publication architecture.',
  inputInstructions: ['Use only the clearly labelled synthetic fixture values.'],
  formula: 'Illustrative net = illustrative amount - illustrative fee',
  methodology: 'This fixture validates content structure only; it does not define platform pricing.',
  workedExamples: [{
    id: 'fixture-example',
    scenario: 'A synthetic documentation scenario.',
    inputs: [{ label: 'Illustrative amount', value: '100.00', unit: 'USD' }],
    assumptions: ['No real platform rate is represented.'],
    calculationSteps: ['Read the synthetic inputs.', 'Apply the documented illustrative operation.'],
    expectedOutput: 'A clearly labelled synthetic result.',
    currencyOrUnit: 'USD',
    roundingPolicy: 'Currency minor units.',
    illustrativeRateDisclosure: 'All values are synthetic test data.',
    independentlyVerified: true,
  }],
  resultInterpretation: ['The fixture result proves component integration only.'],
  practicalUseCases: ['Validate server-rendered calculator education and SEO contracts.'],
  commonMistakes: ['Do not interpret fixture values as current platform fees.'],
  assumptions: ['The fixture remains isolated from production.'],
  limitations: ['It is not a real calculator or source verification record.'],
  warnings: ['Synthetic test content must never enter public discovery.'],
  faqs: [{ id: 'fixture-faq', question: 'Is this a published business calculator?', answer: 'No. It is an isolated noindex fixture.' }],
  officialSourceIds: [],
  relatedCalculatorIds: ['mortgage-calculator', 'stripe-fee'],
  lastUpdated: '2026-12-05',
  lastVerified: '2026-12-05',
};

const breadcrumbs = [
  { name: 'Fixture home', path: '/' },
  { name: 'Publication fixture', path: '/publication' },
] as const;

export default function PublicationFixturePage() {
  const planned = proposedBusinessCalculators.find(({ id }) => id === 'stripe-fee');
  if (!planned) throw new Error('Synthetic gate fixture requires the approved Stripe proposal.');
  const gate = validatePublicationCandidate({
    calculator: planned,
    seo: { ...seo, canonicalRoute: planned.proposedCanonicalRoute },
    educationalContent: content,
    sources: [],
    publicRelatedCalculatorIds: ['stripe-fee'],
    browserValidation: 'not-started',
    accessibilityValidation: 'not-started',
    structuredDataValidation: 'passed',
    editorialReview: {
      state: 'awaiting-human-review', humanAccepted: false, acceptedAt: null,
      reviewerReference: null, notes: ['Tests cannot approve human review.'],
    },
    ownerApproval: { state: 'not-requested', acceptedAt: null, approvalReference: null },
  }, [...publishedCalculators, ...proposedBusinessCalculators]);
  const related = filterPublishedRelatedCalculators(content.relatedCalculatorIds, [
    ...publishedCalculators, ...proposedBusinessCalculators,
  ]);
  const webPageData = buildCalculatorWebPageData({
    name: seo.title, description: seo.description, canonicalRoute: seo.canonicalRoute,
  });

  const educational = (
    <>
      <CalculatorSection id="methodology" title="Methodology">
        <p>{content.methodology}</p>
        <FormulaPanel>{content.formula}</FormulaPanel>
        <AssumptionsPanel items={[...content.assumptions, ...content.limitations]} />
      </CalculatorSection>
      <CalculatorSection id="worked-example" title="Worked example">
        <h3>{content.workedExamples[0].scenario}</h3>
        <ol>{content.workedExamples[0].calculationSteps.map((step) => <li key={step}>{step}</li>)}</ol>
        <p><strong>Expected:</strong> {content.workedExamples[0].expectedOutput}</p>
        <p>{content.workedExamples[0].illustrativeRateDisclosure}</p>
      </CalculatorSection>
      <CalculatorSection id="interpretation" title="Result interpretation">
        <p>{content.resultInterpretation[0]}</p>
        <p>{content.warnings[0]}</p>
      </CalculatorSection>
      <SourceReferences sources={[{
        title: 'Synthetic fixture source — not an official pricing source',
        url: 'https://example.test/synthetic-publication-fixture',
        jurisdiction: 'GLOBAL',
        notes: 'This reference exists only to validate source presentation.',
      }]} />
      <CalculatorFAQ items={content.faqs.map(({ question, answer }) => ({ question, answer }))} />
    </>
  );

  return (
    <div data-testid="phase4-3-publication-fixture">
      <script id="fixture-webpage-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(webPageData) }} />
      <CalculatorPageLayout
        title="Synthetic SEO and editorial fixture"
        description="A noindex demonstration of the reusable publication architecture. No real fee, source claim or public calculator is represented."
        breadcrumbs={breadcrumbs}
        schemaId="publication-fixture-visible-breadcrumb"
        reviewedLabel="Fixture status: human review intentionally not approved"
        calculator={<CalculatorCard title="Synthetic fixture inputs" description="No interactive production formula is implemented here."><p>Illustrative amount: USD 100.00</p></CalculatorCard>}
        result={<ResultCard title="Publication gate" state="warning" message="The planned calculator is correctly rejected."><p data-testid="gate-status">Eligible: {String(gate.eligible)}</p><ul>{gate.issues.map((issue) => <li key={`${issue.code}-${issue.message}`}>{issue.message}</li>)}</ul></ResultCard>}
        tableOfContents={<TableOfContents links={[
          { id: 'methodology', label: 'Methodology' },
          { id: 'worked-example', label: 'Worked example' },
          { id: 'interpretation', label: 'Result interpretation' },
        ]} />}
        educationalContent={educational}
        relatedCalculators={<RelatedCalculators links={related.map((calculator) => ({
          title: calculator.title, description: calculator.shortDescription, href: calculator.route,
        }))} />}
      />
    </div>
  );
}
