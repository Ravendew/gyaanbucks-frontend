import type { BusinessCurrencyCode } from '../../data/calculatorRegistry.ts';
import { businessCurrencyDefinitions, formatBusinessCurrency } from '../businessStandards.ts';
import type {
  BasisPoints,
  DecimalRate,
  FixedDecimal,
  Money,
  Percentage,
  Ratio,
  RoundingMode,
  SerializedMoney,
} from './types.ts';

const MAX_SCALE = 12;
const MAX_DECIMAL_INPUT_LENGTH = 64;
const MAX_ABSOLUTE_COEFFICIENT = 10n ** 30n;

export function powerOfTen(exponent: number): bigint {
  if (!Number.isInteger(exponent) || exponent < 0 || exponent > 30) {
    throw new RangeError('Decimal scale must be an integer from 0 to 30.');
  }
  return 10n ** BigInt(exponent);
}

export function parseFixedDecimal(
  raw: string,
  options: { maxScale?: number; maxLength?: number } = {},
): FixedDecimal {
  const value = raw.trim();
  const maxScale = options.maxScale ?? MAX_SCALE;
  const maxLength = options.maxLength ?? MAX_DECIMAL_INPUT_LENGTH;
  if (value.length === 0) throw new TypeError('A decimal value is required.');
  if (value.length > maxLength) throw new RangeError('Decimal input is too long.');
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(value)) {
    throw new TypeError('Use plain decimal notation without separators or exponents.');
  }

  const negative = value.startsWith('-');
  const unsigned = value.replace(/^[+-]/, '');
  const [integerPart, fractionPart = ''] = unsigned.split('.');
  if (fractionPart.length > maxScale) {
    throw new RangeError(`A maximum of ${maxScale} decimal places is supported.`);
  }
  const digits = `${integerPart}${fractionPart}`.replace(/^0+(?=\d)/, '') || '0';
  const coefficient = BigInt(`${negative ? '-' : ''}${digits}`);
  if (coefficient > MAX_ABSOLUTE_COEFFICIENT || coefficient < -MAX_ABSOLUTE_COEFFICIENT) {
    throw new RangeError('Decimal input exceeds the supported magnitude.');
  }
  return normalizeDecimal({ coefficient, scale: fractionPart.length });
}

export function normalizeDecimal(value: FixedDecimal): FixedDecimal {
  let { coefficient, scale } = value;
  while (scale > 0 && coefficient % 10n === 0n) {
    coefficient /= 10n;
    scale -= 1;
  }
  return { coefficient, scale };
}

export function decimalToString(value: FixedDecimal, minimumScale = 0): string {
  const scale = Math.max(value.scale, minimumScale);
  const coefficient = value.coefficient * powerOfTen(scale - value.scale);
  const negative = coefficient < 0n;
  const digits = (negative ? -coefficient : coefficient).toString().padStart(scale + 1, '0');
  const integer = scale === 0 ? digits : digits.slice(0, -scale);
  const fraction = scale === 0 ? '' : `.${digits.slice(-scale)}`;
  return `${negative ? '-' : ''}${integer}${fraction}`;
}

export function compareDecimals(left: FixedDecimal, right: FixedDecimal): number {
  const scale = Math.max(left.scale, right.scale);
  const leftValue = left.coefficient * powerOfTen(scale - left.scale);
  const rightValue = right.coefficient * powerOfTen(scale - right.scale);
  return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
}

export function addDecimals(left: FixedDecimal, right: FixedDecimal): FixedDecimal {
  const scale = Math.max(left.scale, right.scale);
  return normalizeDecimal({
    coefficient:
      left.coefficient * powerOfTen(scale - left.scale) +
      right.coefficient * powerOfTen(scale - right.scale),
    scale,
  });
}

export function subtractDecimals(left: FixedDecimal, right: FixedDecimal): FixedDecimal {
  return addDecimals(left, { coefficient: -right.coefficient, scale: right.scale });
}

export function multiplyDecimals(left: FixedDecimal, right: FixedDecimal): FixedDecimal {
  return normalizeDecimal({
    coefficient: left.coefficient * right.coefficient,
    scale: left.scale + right.scale,
  });
}

export function divideAndRound(
  numerator: bigint,
  denominator: bigint,
  mode: RoundingMode = 'half-away-from-zero',
): bigint {
  if (denominator === 0n) throw new RangeError('Cannot divide by zero.');
  const negative = (numerator < 0n) !== (denominator < 0n);
  const absoluteNumerator = numerator < 0n ? -numerator : numerator;
  const absoluteDenominator = denominator < 0n ? -denominator : denominator;
  const quotient = absoluteNumerator / absoluteDenominator;
  const remainder = absoluteNumerator % absoluteDenominator;
  if (remainder === 0n || mode === 'toward-zero') return negative ? -quotient : quotient;

  let increment = false;
  if (mode === 'away-from-zero') increment = true;
  if (mode === 'half-away-from-zero') increment = remainder * 2n >= absoluteDenominator;
  if (mode === 'half-even') {
    const doubled = remainder * 2n;
    increment = doubled > absoluteDenominator || (doubled === absoluteDenominator && quotient % 2n !== 0n);
  }
  const rounded = quotient + (increment ? 1n : 0n);
  return negative ? -rounded : rounded;
}

export function divideDecimals(
  numerator: FixedDecimal,
  denominator: FixedDecimal,
  outputScale = 8,
  rounding: RoundingMode = 'half-away-from-zero',
): FixedDecimal {
  if (denominator.coefficient === 0n) throw new RangeError('Cannot divide by zero.');
  const scaledNumerator = numerator.coefficient * powerOfTen(denominator.scale + outputScale);
  const scaledDenominator = denominator.coefficient * powerOfTen(numerator.scale);
  return normalizeDecimal({
    coefficient: divideAndRound(scaledNumerator, scaledDenominator, rounding),
    scale: outputScale,
  });
}

export function percentage(raw: string): Percentage {
  return { value: parseFixedDecimal(raw), representation: 'percent' };
}

export function decimalRate(raw: string): DecimalRate {
  return { value: parseFixedDecimal(raw), representation: 'decimal-rate' };
}

export function basisPoints(value: bigint): BasisPoints {
  return { value, representation: 'basis-points' };
}

export function percentageToRate(value: Percentage): DecimalRate {
  return {
    value: normalizeDecimal({ coefficient: value.value.coefficient, scale: value.value.scale + 2 }),
    representation: 'decimal-rate',
  };
}

export function basisPointsToPercentage(value: BasisPoints): Percentage {
  return { value: normalizeDecimal({ coefficient: value.value, scale: 2 }), representation: 'percent' };
}

export function ratio(numerator: bigint, denominator: bigint): Ratio {
  if (denominator === 0n) throw new RangeError('A ratio denominator cannot be zero.');
  return { numerator, denominator };
}

export function currencyScale(currency: BusinessCurrencyCode): number {
  return businessCurrencyDefinitions[currency].decimalDigits;
}

export function moneyFromMinorUnits(currency: BusinessCurrencyCode, minorUnits: bigint): Money {
  return { currency, minorUnits, scale: currencyScale(currency) };
}

export function parseMoney(raw: string, currency: BusinessCurrencyCode): Money {
  const scale = currencyScale(currency);
  const parsed = parseFixedDecimal(raw, { maxScale: scale });
  const minorUnits = parsed.coefficient * powerOfTen(scale - parsed.scale);
  return moneyFromMinorUnits(currency, minorUnits);
}

export function moneyToDecimal(money: Money): FixedDecimal {
  return normalizeDecimal({ coefficient: money.minorUnits, scale: money.scale });
}

export function moneyToDecimalString(money: Money): string {
  return decimalToString({ coefficient: money.minorUnits, scale: money.scale }, money.scale);
}

export function formatMoneyForDisplay(money: Money, locale?: string): string {
  const absoluteMinorUnits = money.minorUnits < 0n ? -money.minorUnits : money.minorUnits;
  if (absoluteMinorUnits <= BigInt(Number.MAX_SAFE_INTEGER)) {
    const value = Number(money.minorUnits) / Number(powerOfTen(money.scale));
    return formatBusinessCurrency(value, money.currency, locale);
  }
  return `${money.currency} ${moneyToDecimalString(money)}`;
}

export function serializeMoney(money: Money): SerializedMoney {
  return {
    currency: money.currency,
    minorUnits: money.minorUnits.toString(),
    scale: money.scale,
    decimal: moneyToDecimalString(money),
  };
}

export function assertSameCurrency(amounts: readonly Money[]): BusinessCurrencyCode {
  if (amounts.length === 0) throw new RangeError('At least one monetary amount is required.');
  const currency = amounts[0].currency;
  if (amounts.some((amount) => amount.currency !== currency || amount.scale !== amounts[0].scale)) {
    throw new TypeError('Monetary amounts must use the same currency and scale.');
  }
  return currency;
}

export function addMoney(...amounts: readonly Money[]): Money {
  const currency = assertSameCurrency(amounts);
  return moneyFromMinorUnits(currency, amounts.reduce((sum, amount) => sum + amount.minorUnits, 0n));
}

export function subtractMoney(left: Money, right: Money): Money {
  assertSameCurrency([left, right]);
  return moneyFromMinorUnits(left.currency, left.minorUnits - right.minorUnits);
}

export function multiplyMoneyByDecimal(
  money: Money,
  multiplier: FixedDecimal,
  rounding: RoundingMode = 'half-away-from-zero',
): Money {
  return moneyFromMinorUnits(
    money.currency,
    divideAndRound(money.minorUnits * multiplier.coefficient, powerOfTen(multiplier.scale), rounding),
  );
}

export function multiplyMoneyByRate(
  money: Money,
  rate: DecimalRate,
  rounding: RoundingMode = 'half-away-from-zero',
): Money {
  return multiplyMoneyByDecimal(money, rate.value, rounding);
}

export function divideMoneyByDecimal(
  money: Money,
  divisor: FixedDecimal,
  rounding: RoundingMode = 'half-away-from-zero',
): Money {
  if (divisor.coefficient === 0n) throw new RangeError('Cannot divide money by zero.');
  return moneyFromMinorUnits(
    money.currency,
    divideAndRound(money.minorUnits * powerOfTen(divisor.scale), divisor.coefficient, rounding),
  );
}

export function minMoney(left: Money, right: Money): Money {
  assertSameCurrency([left, right]);
  return left.minorUnits <= right.minorUnits ? left : right;
}

export function maxMoney(left: Money, right: Money): Money {
  assertSameCurrency([left, right]);
  return left.minorUnits >= right.minorUnits ? left : right;
}
