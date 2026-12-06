import type {
  CalculationIssue,
  CalculationMetric,
  CalculationResult,
  FailedCalculation,
  Money,
  PrecisionPolicy,
  SuccessfulCalculation,
} from './types.ts';

export const defaultFinancialPrecision: PrecisionPolicy = {
  currencyScale: 2,
  componentRounding: 'half-away-from-zero',
  totalRounding: 'half-away-from-zero',
};

export function invalidCalculation(issues: readonly CalculationIssue[]): FailedCalculation {
  return { kind: 'invalid-input', issues };
}

export function unsupportedCalculation(
  message: string,
  code: CalculationIssue['code'] = 'unsupported-model',
): FailedCalculation {
  return { kind: 'unsupported-calculation', issues: [{ code, message }] };
}

export function missingRulesCalculation(message: string): FailedCalculation {
  return { kind: 'missing-verified-rules', issues: [{ code: 'missing-rules', message }] };
}

export function undefinedCalculation(message: string, field?: string): FailedCalculation {
  return { kind: 'undefined-result', issues: [{ code: 'zero-denominator', message, field }] };
}

function containsUnsafeMetric(metric: CalculationMetric): boolean {
  if (typeof metric.value === 'string' || typeof metric.value === 'bigint') return false;
  if ('minorUnits' in metric.value) return false;
  return !Number.isInteger(metric.value.scale) || metric.value.scale < 0;
}

export function successfulCalculation<T>(
  result: Omit<SuccessfulCalculation<T>, 'kind'>,
): CalculationResult<T> {
  if (
    containsUnsafeMetric(result.primary) ||
    result.secondary.some(containsUnsafeMetric) ||
    result.breakdown.some(containsUnsafeMetric)
  ) {
    return {
      kind: 'undefined-result',
      issues: [{ code: 'unsafe-result', message: 'The calculation produced an unsafe result.' }],
    };
  }
  return { kind: 'success', ...result };
}

export function moneyMetric(id: string, label: string, value: Money): CalculationMetric {
  return { id, label, value, unit: value.currency };
}
