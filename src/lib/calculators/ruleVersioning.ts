import type {
  PlatformFeeComponent,
  PlatformFeeRuleSet,
} from '../../data/platformFeeRules.ts';
import type {
  BusinessCurrencyCode,
  SupportedJurisdiction,
} from '../../data/calculatorRegistry.ts';
import { parseFixedDecimal } from './numeric.ts';
import type { CalculationIssue } from './types.ts';

export type FeeRuleLookupQuery = {
  platformId: string;
  market: SupportedJurisdiction;
  currency: BusinessCurrencyCode;
  transactionType: string;
  sellerOrAccountTier: string | null;
  effectiveDate: string;
};

export type FeeRuleLookupResult =
  | { kind: 'found'; rule: PlatformFeeRuleSet }
  | { kind: 'missing'; issues: readonly CalculationIssue[] }
  | { kind: 'conflict'; issues: readonly CalculationIssue[]; rules: readonly PlatformFeeRuleSet[] }
  | { kind: 'invalid-query'; issues: readonly CalculationIssue[] };

function parseIsoDate(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? timestamp
    : null;
}

function validateDecimalString(value: string, field: string, issues: CalculationIssue[]): void {
  try {
    parseFixedDecimal(value);
  } catch {
    issues.push({ code: 'invalid-number', message: `${field} must be a plain decimal string.` });
  }
}

function validateComponent(component: PlatformFeeComponent, issues: CalculationIssue[]): void {
  if (component.kind === 'percentage') {
    validateDecimalString(component.ratePercent, 'Percentage rate', issues);
    if (component.minimum) validateDecimalString(component.minimum, 'Minimum fee', issues);
    if (component.maximum) validateDecimalString(component.maximum, 'Maximum fee', issues);
  }
  if (component.kind === 'fixed') {
    validateDecimalString(component.amount, 'Fixed fee', issues);
    if (component.minimum) validateDecimalString(component.minimum, 'Minimum fee', issues);
    if (component.maximum) validateDecimalString(component.maximum, 'Maximum fee', issues);
  }
  if (component.kind === 'tiered') {
    for (const tier of component.tiers) {
      if (tier.upTo) validateDecimalString(tier.upTo, 'Tier boundary', issues);
      if (tier.percentageRate) validateDecimalString(tier.percentageRate, 'Tier percentage', issues);
      if (tier.fixedAmount) validateDecimalString(tier.fixedAmount, 'Tier fixed amount', issues);
    }
  }
  if (component.kind === 'conditional') component.components.forEach((child) => validateComponent(child, issues));
  if (component.kind === 'tax-on-fees') validateDecimalString(component.ratePercent, 'Tax-on-fees rate', issues);
}

export function validatePlatformFeeRuleSet(rule: PlatformFeeRuleSet): CalculationIssue[] {
  const issues: CalculationIssue[] = [];
  const effectiveFrom = rule.effectiveFrom ? parseIsoDate(rule.effectiveFrom) : null;
  const effectiveTo = rule.effectiveTo ? parseIsoDate(rule.effectiveTo) : null;
  const verified = parseIsoDate(rule.lastVerifiedDate);
  if ((rule.effectiveFrom && effectiveFrom === null) || (rule.effectiveTo && effectiveTo === null) || verified === null) {
    issues.push({ code: 'invalid-rule-period', message: 'Rule dates must be valid ISO calendar dates.' });
  }
  if (effectiveFrom !== null && effectiveTo !== null && effectiveTo < effectiveFrom) {
    issues.push({ code: 'invalid-rule-period', message: 'Rule effectiveTo cannot precede effectiveFrom.' });
  }
  if (!rule.ruleVersion.trim()) issues.push({ code: 'required', message: 'A rule version is required.' });
  if (!rule.officialSourceTitle.trim() || !/^https:\/\//i.test(rule.officialSourceUrl)) {
    issues.push({ code: 'missing-rules', message: 'Verified rules require an official source title and HTTPS URL.' });
  }
  rule.components.forEach((component) => validateComponent(component, issues));
  return issues;
}

export function lookupPlatformFeeRule(
  query: FeeRuleLookupQuery,
  rules: readonly PlatformFeeRuleSet[],
): FeeRuleLookupResult {
  const effectiveDate = parseIsoDate(query.effectiveDate);
  if (effectiveDate === null) {
    return { kind: 'invalid-query', issues: [{ code: 'invalid-rule-period', message: 'Lookup date must be a valid ISO calendar date.', field: 'effectiveDate' }] };
  }

  const exactMarketRules = rules.filter((rule) =>
    rule.platformId === query.platformId &&
    rule.market === query.market &&
    rule.currency === query.currency &&
    rule.transactionType === query.transactionType &&
    rule.sellerOrAccountTier === query.sellerOrAccountTier
  );
  const validRules = exactMarketRules.filter((rule) => {
    if (validatePlatformFeeRuleSet(rule).length > 0 || rule.sourceVerificationStatus !== 'verified') return false;
    const from = rule.effectiveFrom ? parseIsoDate(rule.effectiveFrom) : null;
    const to = rule.effectiveTo ? parseIsoDate(rule.effectiveTo) : null;
    return (from === null || effectiveDate >= from) && (to === null || effectiveDate <= to);
  });

  if (validRules.length === 1) return { kind: 'found', rule: validRules[0] };
  if (validRules.length > 1) {
    return {
      kind: 'conflict',
      rules: validRules,
      issues: [{ code: 'conflicting-rules', message: 'Multiple verified rule versions apply to the requested date.' }],
    };
  }
  return {
    kind: 'missing',
    issues: [{
      code: 'missing-rules',
      message: exactMarketRules.length
        ? 'No verified rule version applies to the requested date.'
        : 'No exact platform, market, currency, transaction and tier rule was found.',
    }],
  };
}
