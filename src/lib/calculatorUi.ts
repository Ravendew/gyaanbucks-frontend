import type { BusinessCurrencyCode } from '../data/calculatorRegistry.ts';
import { formatBusinessCurrency } from './businessStandards.ts';

export type ParsedCalculatorNumber =
  | { state: 'empty'; value: null }
  | { state: 'intermediate'; value: null }
  | { state: 'invalid'; value: null }
  | { state: 'valid'; value: number };

const intermediateNumberPattern = /^-?(?:\d+\.?\d*|\.\d*)?$/;

export function parseCalculatorNumber(rawValue: string): ParsedCalculatorNumber {
  const value = rawValue.trim();
  if (value === '') return { state: 'empty', value: null };
  if (!intermediateNumberPattern.test(value)) {
    return { state: 'invalid', value: null };
  }
  if (['-', '.', '-.'].includes(value) || value.endsWith('.')) {
    return { state: 'intermediate', value: null };
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return { state: 'invalid', value: null };
  return { state: 'valid', value: parsed };
}

export function formatCalculatorCurrency(
  value: number,
  currency: BusinessCurrencyCode,
  locale?: string,
): string {
  if (!Number.isFinite(value)) return 'Unavailable';
  return formatBusinessCurrency(value, currency, locale);
}

export function protectCsvFormula(value: string): string {
  return /^[\t\r\n ]*[=+\-@]/.test(value) ? `'${value}` : value;
}

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (typeof value === 'boolean') return String(value);
  const protectedValue = protectCsvFormula(value);
  return /[",\r\n]/.test(protectedValue)
    ? `"${protectedValue.replaceAll('"', '""')}"`
    : protectedValue;
}

export function createCsv(rows: readonly (readonly (string | number | boolean | null | undefined)[])[]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

export function safeDownloadFilename(filename: string): string {
  const normalized = filename
    .trim()
    .replace(/[^a-z0-9._-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^[.-]+/, '')
    .toLowerCase();
  return normalized.toLowerCase().endsWith('.csv')
    ? normalized
    : `${normalized || 'calculation-results'}.csv`;
}
