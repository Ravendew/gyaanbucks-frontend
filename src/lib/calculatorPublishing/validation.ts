import type { CalculatorDefinition } from '../../data/calculatorRegistry.ts';
import { validateSeoMetadata } from './metadata.ts';
import type {
  CalculatorPublicationCandidate,
  EducationalContentContract,
  OfficialSourceRecord,
  PublicationGateResult,
} from './contracts.ts';

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function isRealIsoDate(value: string): boolean {
  if (!isoDatePattern.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function validateOfficialSource(source: OfficialSourceRecord): string[] {
  const errors: string[] = [];
  if (!source.id.trim()) errors.push('Source ID is required.');
  if (!source.title.trim()) errors.push(`${source.id}: source title is required.`);
  try {
    if (new URL(source.url).protocol !== 'https:') errors.push(`${source.id}: source URL must use HTTPS.`);
  } catch {
    errors.push(`${source.id}: source URL is invalid.`);
  }
  for (const [label, value] of [
    ['effectiveFrom', source.effectiveFrom], ['effectiveTo', source.effectiveTo],
    ['verifiedOn', source.verifiedOn], ['recommendedNextReview', source.recommendedNextReview],
  ] as const) {
    if (value !== null && !isRealIsoDate(value)) errors.push(`${source.id}: ${label} must be a real ISO date.`);
  }
  if (source.effectiveFrom && source.effectiveTo && source.effectiveFrom > source.effectiveTo) {
    errors.push(`${source.id}: effective period is invalid.`);
  }
  if (source.reviewStatus === 'verified-current' && !source.verifiedOn) {
    errors.push(`${source.id}: a current verified source needs a genuine verification date.`);
  }
  return errors;
}

export function validateEducationalContent(content: EducationalContentContract): string[] {
  const errors: string[] = [];
  const requiredText = [
    ['purpose', content.purpose], ['intendedAudience', content.intendedAudience],
    ['formula', content.formula], ['methodology', content.methodology],
  ] as const;
  for (const [field, value] of requiredText) if (!value.trim()) errors.push(`${field} is required.`);
  const requiredLists = [
    ['inputInstructions', content.inputInstructions],
    ['resultInterpretation', content.resultInterpretation],
    ['practicalUseCases', content.practicalUseCases],
    ['commonMistakes', content.commonMistakes],
    ['assumptions', content.assumptions],
    ['limitations', content.limitations],
  ] as const;
  for (const [field, values] of requiredLists) {
    if (!values.length || values.some((value) => !value.trim())) errors.push(`${field} requires useful non-empty content.`);
  }
  const ids = [
    ...content.workedExamples.map(({ id }) => id),
    ...content.faqs.map(({ id }) => id),
    ...(content.comparisonTables ?? []).map(({ id }) => id),
  ];
  if (new Set(ids).size !== ids.length) errors.push('Educational section item IDs must be unique.');
  for (const example of content.workedExamples) {
    if (!example.inputs.length || !example.calculationSteps.length || !example.expectedOutput.trim()) {
      errors.push(`Worked example ${example.id} is incomplete.`);
    }
    if (!example.independentlyVerified) errors.push(`Worked example ${example.id} needs independent verification.`);
  }
  for (const table of content.comparisonTables ?? []) {
    if (!table.columns.length || table.rows.some((row) => row.length !== table.columns.length)) {
      errors.push(`Comparison table ${table.id} has incompatible columns and rows.`);
    }
  }
  for (const [field, value] of [['lastUpdated', content.lastUpdated], ['lastVerified', content.lastVerified]] as const) {
    if (value !== null && !isRealIsoDate(value)) errors.push(`${field} must be a genuine ISO date when supplied.`);
  }
  return errors;
}

export function validateTableOfContents(
  links: readonly { id: string; label: string }[],
  renderedSectionIds: readonly string[],
): string[] {
  const errors: string[] = [];
  const sectionIds = new Set(renderedSectionIds);
  if (new Set(links.map(({ id }) => id)).size !== links.length) errors.push('Table-of-contents IDs must be unique.');
  for (const link of links) {
    if (!link.label.trim()) errors.push(`Table-of-contents label is empty for ${link.id}.`);
    if (!sectionIds.has(link.id)) errors.push(`Table-of-contents target is missing: ${link.id}.`);
  }
  return errors;
}

export function validatePublicationCandidate(
  candidate: CalculatorPublicationCandidate,
  allCalculators: readonly CalculatorDefinition[],
): PublicationGateResult {
  const issues: { code: string; message: string }[] = [];
  const add = (code: string, message: string) => issues.push({ code, message });
  const calculator = candidate.calculator;
  if (calculator.implementationStatus !== 'implemented') add('implementation-missing', 'The real calculator implementation is missing.');
  if (calculator.lifecycleStatus !== 'ready') add('lifecycle-not-ready', 'Calculator lifecycle must be ready before publication.');
  if (!calculator.route || calculator.route !== calculator.proposedCanonicalRoute) add('route-invalid', 'Implemented route must equal the approved canonical route.');
  if (calculator.calculationTestStatus !== 'passed') add('calculation-tests-missing', 'Calculation tests must pass.');
  if (!['verified', 'not-applicable'].includes(calculator.ruleVerificationStatus)) add('rules-unverified', 'Applicable calculation rules are not verified.');
  for (const error of validateSeoMetadata(candidate.seo)) add('seo-invalid', error);
  if (candidate.seo.canonicalRoute !== calculator.proposedCanonicalRoute) add('canonical-mismatch', 'SEO canonical does not match the approved proposal.');
  if (!candidate.seo.robots.index || !candidate.seo.robots.follow) add('robots-not-indexable', 'A publication candidate must explicitly allow indexing and following.');
  for (const error of validateEducationalContent(candidate.educationalContent)) add('content-incomplete', error);
  if (!candidate.educationalContent.lastUpdated) add('content-date-missing', 'A genuine content update date is required.');
  const sourceIds = new Set(candidate.sources.map(({ id }) => id));
  for (const source of candidate.sources) {
    for (const error of validateOfficialSource(source)) add('source-invalid', error);
    if (!calculator.supportedJurisdictions.includes(source.market)) {
      add('source-market-mismatch', `Source market is outside calculator coverage: ${source.market}.`);
    }
    if (source.currency && !calculator.supportedCurrencies.includes(source.currency)) {
      add('source-currency-mismatch', `Source currency is outside calculator coverage: ${source.currency}.`);
    }
  }
  for (const sourceId of candidate.educationalContent.officialSourceIds) {
    if (!sourceIds.has(sourceId)) add('source-reference-missing', `Educational source is missing: ${sourceId}.`);
  }
  const authoritativeSourceRequired = calculator.sourceRequirements.some((requirement) => (
    /authoritative|official|government|market-specific|effective-fee-period/.test(requirement)
  ));
  if (authoritativeSourceRequired && !candidate.sources.some(({ reviewStatus }) => reviewStatus === 'verified-current')) {
    add('verified-source-missing', 'At least one currently verified source is required.');
  }
  if (authoritativeSourceRequired && !candidate.educationalContent.lastVerified) {
    add('content-verification-date-missing', 'Source-dependent content needs a genuine verification date.');
  }
  if (candidate.browserValidation !== 'passed') add('browser-tests-missing', 'Browser validation must pass.');
  if (candidate.accessibilityValidation !== 'passed') add('accessibility-tests-missing', 'Accessibility validation must pass.');
  if (candidate.structuredDataValidation !== 'passed') add('schema-tests-missing', 'Structured-data validation must pass.');
  if (candidate.editorialReview.state !== 'approved' || !candidate.editorialReview.humanAccepted || !candidate.editorialReview.acceptedAt) {
    add('human-review-missing', 'Genuine human editorial acceptance is required.');
  } else if (!isRealIsoDate(candidate.editorialReview.acceptedAt)) {
    add('human-review-date-invalid', 'Human editorial acceptance date must be a genuine ISO date.');
  }
  if (candidate.ownerApproval.state !== 'approved' || !candidate.ownerApproval.acceptedAt || !candidate.ownerApproval.approvalReference) {
    add('owner-approval-missing', 'Explicit recorded owner publication approval is required.');
  } else if (!isRealIsoDate(candidate.ownerApproval.acceptedAt)) {
    add('owner-approval-date-invalid', 'Owner approval date must be a genuine ISO date.');
  }
  for (const relatedId of candidate.publicRelatedCalculatorIds) {
    const related = allCalculators.find(({ id }) => id === relatedId);
    if (!related?.published || !related.route) add('unpublished-related-link', `Related calculator is not published: ${relatedId}.`);
  }
  return { eligible: issues.length === 0, issues };
}

export function filterPublishedRelatedCalculators(
  ids: readonly string[],
  calculators: readonly CalculatorDefinition[],
): (CalculatorDefinition & { published: true; route: string })[] {
  return ids.flatMap((id) => {
    const calculator = calculators.find((entry) => entry.id === id);
    return calculator?.published && calculator.route
      ? [calculator as CalculatorDefinition & { published: true; route: string }]
      : [];
  });
}
