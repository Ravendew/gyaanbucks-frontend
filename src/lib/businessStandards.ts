import type {
  BusinessCurrencyCode,
  SupportedJurisdiction,
} from '@/data/calculatorRegistry';

export type BusinessCurrencyDefinition = {
  code: BusinessCurrencyCode;
  symbol: string;
  defaultLocale: string;
  decimalDigits: number;
  jurisdictions: readonly SupportedJurisdiction[];
};

export const defaultBusinessCurrency: BusinessCurrencyCode = 'USD';

export const businessCurrencyDefinitions = {
  USD: { code: 'USD', symbol: '$', defaultLocale: 'en-US', decimalDigits: 2, jurisdictions: ['US', 'GLOBAL'] },
  GBP: { code: 'GBP', symbol: '£', defaultLocale: 'en-GB', decimalDigits: 2, jurisdictions: ['GB'] },
  EUR: { code: 'EUR', symbol: '€', defaultLocale: 'en-IE', decimalDigits: 2, jurisdictions: ['EU'] },
  CAD: { code: 'CAD', symbol: 'CA$', defaultLocale: 'en-CA', decimalDigits: 2, jurisdictions: ['CA'] },
  AUD: { code: 'AUD', symbol: 'A$', defaultLocale: 'en-AU', decimalDigits: 2, jurisdictions: ['AU'] },
  INR: { code: 'INR', symbol: '₹', defaultLocale: 'en-IN', decimalDigits: 2, jurisdictions: ['IN'] },
} as const satisfies Record<BusinessCurrencyCode, BusinessCurrencyDefinition>;

export function formatBusinessCurrency(
  amount: number,
  currency: BusinessCurrencyCode = defaultBusinessCurrency,
  locale?: string,
): string {
  const definition = businessCurrencyDefinitions[currency];
  return new Intl.NumberFormat(locale ?? definition.defaultLocale, {
    style: 'currency',
    currency,
    minimumFractionDigits: definition.decimalDigits,
    maximumFractionDigits: definition.decimalDigits,
  }).format(amount);
}

export const currencyArchitectureNotes = {
  selectionDoesNotConvertForeignExchange: true,
  liveExchangeRatesProvided: false,
  jurisdictionMustBeExplicitWhenRulesDiffer: true,
  customRatesAllowedOnlyWhenCalculatorDocumentsTheirMeaning: true,
} as const;
