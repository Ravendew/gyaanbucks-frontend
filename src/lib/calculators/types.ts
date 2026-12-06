import type {
  BusinessCurrencyCode,
  SupportedJurisdiction,
} from '../../data/calculatorRegistry.ts';

export type RoundingMode =
  | 'half-away-from-zero'
  | 'half-even'
  | 'toward-zero'
  | 'away-from-zero';

export type FixedDecimal = Readonly<{
  coefficient: bigint;
  scale: number;
}>;

export type Money = Readonly<{
  currency: BusinessCurrencyCode;
  minorUnits: bigint;
  scale: number;
}>;

export type Percentage = Readonly<{
  value: FixedDecimal;
  representation: 'percent';
}>;

export type DecimalRate = Readonly<{
  value: FixedDecimal;
  representation: 'decimal-rate';
}>;

export type BasisPoints = Readonly<{
  value: bigint;
  representation: 'basis-points';
}>;

export type Ratio = Readonly<{
  numerator: bigint;
  denominator: bigint;
}>;

export type PrecisionPolicy = Readonly<{
  currencyScale: number;
  componentRounding: RoundingMode;
  totalRounding: RoundingMode;
}>;

export type SerializedMoney = {
  currency: BusinessCurrencyCode;
  minorUnits: string;
  scale: number;
  decimal: string;
};

export type CalculationIssueCode =
  | 'required'
  | 'empty'
  | 'intermediate'
  | 'invalid-number'
  | 'non-finite'
  | 'out-of-range'
  | 'unsupported-precision'
  | 'integer-required'
  | 'positive-required'
  | 'non-negative-required'
  | 'input-too-long'
  | 'unsupported-notation'
  | 'currency-mismatch'
  | 'unsupported-jurisdiction'
  | 'incompatible-fields'
  | 'zero-denominator'
  | 'missing-rules'
  | 'conflicting-rules'
  | 'invalid-rule-period'
  | 'unsupported-model'
  | 'unsafe-result';

export type CalculationIssue = {
  code: CalculationIssueCode;
  message: string;
  field?: string;
};

export type SourceRuleMetadata = {
  platformId: string;
  market: SupportedJurisdiction;
  currency: BusinessCurrencyCode;
  ruleVersion: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  lastVerifiedDate: string;
  officialSourceUrl: string;
};

export type CalculationMetric = {
  id: string;
  label: string;
  value: Money | FixedDecimal | bigint | string;
  unit?: BusinessCurrencyCode | 'percent' | 'ratio' | 'count' | 'duration';
};

export type CalculationBreakdownItem = CalculationMetric & {
  operation?: string;
};

export type SuccessfulCalculation<T> = {
  kind: 'success';
  status: 'success' | 'warning' | 'estimate';
  value: T;
  primary: CalculationMetric;
  secondary: readonly CalculationMetric[];
  breakdown: readonly CalculationBreakdownItem[];
  methodologyId: string;
  assumptions: readonly string[];
  warnings: readonly string[];
  sourceRule?: SourceRuleMetadata;
  precision: PrecisionPolicy;
};

export type FailedCalculationKind =
  | 'invalid-input'
  | 'unsupported-calculation'
  | 'missing-verified-rules'
  | 'undefined-result';

export type FailedCalculation = {
  kind: FailedCalculationKind;
  issues: readonly CalculationIssue[];
};

export type CalculationResult<T> = SuccessfulCalculation<T> | FailedCalculation;

export type TaxCalculationRequest = {
  jurisdiction: SupportedJurisdiction;
  taxYear: number;
  filingStatus: string;
  taxableAmount: Money;
  deductionAssumptions: readonly string[];
};

export type TaxRuleRequirements = {
  jurisdiction: SupportedJurisdiction;
  taxYear: number;
  filingStatuses: readonly string[];
  progressiveBracketsRequired: boolean;
  thresholdsRequired: boolean;
  officialSourceUrls: readonly string[];
  lastVerifiedDate: string | null;
  qualifiedReviewRequired: true;
};
