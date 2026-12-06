import type { Money } from './types.ts';
import type { CalculationIssue, FixedDecimal } from './types.ts';
import { compareDecimals, parseFixedDecimal } from './numeric.ts';

export type NumericValidationConstraints = {
  field?: string;
  required?: boolean;
  integerOnly?: boolean;
  positive?: boolean;
  nonNegative?: boolean;
  minimum?: string;
  maximum?: string;
  maximumScale?: number;
  maximumLength?: number;
  allowScientificNotation?: boolean;
};

export type NumericInputValidation =
  | { state: 'empty'; raw: string; issue?: CalculationIssue }
  | { state: 'intermediate'; raw: string; issue?: CalculationIssue }
  | { state: 'valid'; raw: string; value: FixedDecimal }
  | { state: 'invalid'; raw: string; issue: CalculationIssue }
  | { state: 'out-of-range'; raw: string; issue: CalculationIssue }
  | { state: 'unsupported-precision'; raw: string; issue: CalculationIssue };

const intermediatePattern = /^[+-]?(?:\d+\.?\d*|\.\d*)?$/;

function issue(
  code: CalculationIssue['code'],
  message: string,
  field?: string,
): CalculationIssue {
  return { code, message, field };
}

export function validateNumericInput(
  raw: string,
  constraints: NumericValidationConstraints = {},
): NumericInputValidation {
  const trimmed = raw.trim();
  const field = constraints.field;
  const maximumLength = constraints.maximumLength ?? 64;
  if (trimmed === '') {
    return constraints.required
      ? { state: 'empty', raw, issue: issue('required', 'This value is required.', field) }
      : { state: 'empty', raw };
  }
  if (trimmed.length > maximumLength) {
    return { state: 'invalid', raw, issue: issue('input-too-long', `Use at most ${maximumLength} characters.`, field) };
  }
  if (/^[+-]?(?:Infinity|NaN)$/i.test(trimmed)) {
    return { state: 'invalid', raw, issue: issue('non-finite', 'Enter a finite numeric value.', field) };
  }
  if (/[eE]/.test(trimmed) && !constraints.allowScientificNotation) {
    return { state: 'invalid', raw, issue: issue('unsupported-notation', 'Scientific notation is not supported for this field.', field) };
  }
  if (!intermediatePattern.test(trimmed)) {
    return { state: 'invalid', raw, issue: issue('invalid-number', 'Use digits with an optional decimal point.', field) };
  }
  if (['+', '-', '.', '+.', '-.'].includes(trimmed) || trimmed.endsWith('.')) {
    return { state: 'intermediate', raw, issue: issue('intermediate', 'Finish entering the number.', field) };
  }

  const fractionLength = trimmed.split('.')[1]?.length ?? 0;
  const maximumScale = constraints.maximumScale ?? 12;
  if (fractionLength > maximumScale) {
    return {
      state: 'unsupported-precision',
      raw,
      issue: issue('unsupported-precision', `Use no more than ${maximumScale} decimal places.`, field),
    };
  }

  let value: FixedDecimal;
  try {
    value = parseFixedDecimal(trimmed, { maxScale: maximumScale, maxLength: maximumLength });
  } catch (error) {
    return {
      state: 'invalid',
      raw,
      issue: issue('invalid-number', error instanceof Error ? error.message : 'Invalid number.', field),
    };
  }

  if (constraints.integerOnly && value.scale !== 0) {
    return { state: 'invalid', raw, issue: issue('integer-required', 'Enter a whole number.', field) };
  }
  if (constraints.positive && value.coefficient <= 0n) {
    return { state: 'out-of-range', raw, issue: issue('positive-required', 'Enter a value greater than zero.', field) };
  }
  if (constraints.nonNegative && value.coefficient < 0n) {
    return { state: 'out-of-range', raw, issue: issue('non-negative-required', 'Enter zero or a positive value.', field) };
  }
  if (constraints.minimum && compareDecimals(value, parseFixedDecimal(constraints.minimum)) < 0) {
    return { state: 'out-of-range', raw, issue: issue('out-of-range', `Enter a value of at least ${constraints.minimum}.`, field) };
  }
  if (constraints.maximum && compareDecimals(value, parseFixedDecimal(constraints.maximum)) > 0) {
    return { state: 'out-of-range', raw, issue: issue('out-of-range', `Enter a value no greater than ${constraints.maximum}.`, field) };
  }
  return { state: 'valid', raw, value };
}

export function requireFieldWhen(
  condition: boolean,
  raw: string,
  field: string,
): CalculationIssue | null {
  return condition && raw.trim() === ''
    ? issue('required', 'This value is required for the selected calculation.', field)
    : null;
}

export function validateSameCurrency(
  amounts: readonly Money[],
  field?: string,
): CalculationIssue | null {
  if (amounts.length < 2) return null;
  const currency = amounts[0].currency;
  return amounts.some((amount) => amount.currency !== currency)
    ? issue('currency-mismatch', 'Monetary values from different currencies cannot be combined.', field)
    : null;
}

export function collectValidationIssues(
  validations: readonly NumericInputValidation[],
  additional: readonly (CalculationIssue | null | undefined)[] = [],
): CalculationIssue[] {
  return [
    ...validations.flatMap((validation) => validation.state === 'valid' || !validation.issue ? [] : [validation.issue]),
    ...additional.filter((value): value is CalculationIssue => Boolean(value)),
  ];
}
