import type {
  BusinessCurrencyCode,
  SupportedJurisdiction,
} from '@/data/calculatorRegistry';

export type CalculatorValueKind =
  | 'currency'
  | 'percentage'
  | 'number'
  | 'count'
  | 'duration'
  | 'text';

export type CalculatorResultTone =
  | 'neutral'
  | 'positive'
  | 'negative'
  | 'warning';

export type CalculatorResultState =
  | 'idle'
  | 'ready'
  | 'warning'
  | 'error';

export type CalculatorSelectOption<Value extends string = string> = {
  value: Value;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type CalculatorModeOption<Value extends string = string> =
  CalculatorSelectOption<Value>;

export type BreakdownDatum = {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
  tone?: CalculatorResultTone;
};

export type BreakdownColumn = {
  key: string;
  label: string;
  numeric?: boolean;
};

export type BreakdownRow = {
  id: string;
  cells: Readonly<Record<string, string>>;
};

export type CalculatorSourceReference = {
  title: string;
  url: string;
  jurisdiction: SupportedJurisdiction;
  effectiveDate?: string;
  lastVerifiedDate?: string;
  notes?: string;
};

export type CalculatorCurrency = BusinessCurrencyCode;
export type CalculatorJurisdiction = SupportedJurisdiction;

export type CsvValue = string | number | boolean | null | undefined;
export type CsvRow = readonly CsvValue[];
