import type { TaxCalculationRequest, TaxRuleRequirements } from './types.ts';
import type { CalculationIssue } from './types.ts';

// Intentionally empty. Statutory tax rules require separate authoritative
// research, effective-year verification and qualified review.
export const verifiedTaxRuleRequirements: readonly TaxRuleRequirements[] = [];

export function validateTaxCalculationRequest(
  request: TaxCalculationRequest,
  requirements: TaxRuleRequirements | undefined,
): CalculationIssue[] {
  const issues: CalculationIssue[] = [];
  if (!Number.isInteger(request.taxYear) || request.taxYear < 1900 || request.taxYear > 9999) {
    issues.push({ code: 'out-of-range', message: 'Tax year must be a four-digit year.', field: 'taxYear' });
  }
  if (request.taxableAmount.minorUnits < 0n) {
    issues.push({ code: 'non-negative-required', message: 'Taxable amount cannot be negative.', field: 'taxableAmount' });
  }
  if (!requirements) {
    issues.push({ code: 'missing-rules', message: 'No verified statutory tax rules are available for this request.' });
    return issues;
  }
  if (requirements.jurisdiction !== request.jurisdiction || requirements.taxYear !== request.taxYear) {
    issues.push({ code: 'unsupported-jurisdiction', message: 'The supplied tax rules do not match the request jurisdiction and tax year.' });
  }
  if (!requirements.filingStatuses.includes(request.filingStatus)) {
    issues.push({ code: 'incompatible-fields', message: 'Filing status is not supported by the supplied rule set.', field: 'filingStatus' });
  }
  if (!requirements.lastVerifiedDate || requirements.officialSourceUrls.length === 0) {
    issues.push({ code: 'missing-rules', message: 'Tax rules require verified dates and authoritative sources.' });
  }
  return issues;
}
