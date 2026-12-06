import type { BusinessCurrencyCode, SupportedJurisdiction } from '../../data/calculatorRegistry.ts';
import { verifiedPlatformFeeRuleSets, type PlatformFeeRuleSet } from '../../data/platformFeeRules.ts';
import {
  addDecimals,
  decimalToString,
  parseFixedDecimal,
  lookupPlatformFeeRule,
  calculateFees,
  calculateGrossForDesiredNet,
  formatMoneyForDisplay,
  moneyFromMinorUnits,
  parseMoney,
  percentage,
  repeatMoney,
  annualizeMonthly,
  type CalculationIssue,
  type CalculationResult,
  type FeeCalculationValue,
  type FeeComponent,
  type FeeRule,
  type Money,
  type ReverseFeeValue,
} from '../../lib/calculators/index.ts';

export type StripeMarket = Extract<SupportedJurisdiction, 'US' | 'GB' | 'CA' | 'AU' | 'IN'>;
export type StripeMode = 'forward' | 'reverse';
export type StripePricingMode = 'standard' | 'custom';

export type StripePreset = {
  market: StripeMarket;
  name: string;
  currency: BusinessCurrencyCode;
  classifications: readonly { value: string; label: string }[];
  supportsManualEntry: boolean;
  supportsInternationalToggle: boolean;
  supportsCurrencyConversion: boolean;
  reverseSupported: boolean;
  minimumCharge: string;
};

export const stripePresets: readonly StripePreset[] = [
  { market: 'US', name: 'United States', currency: 'USD', classifications: [{ value: 'domestic-card', label: 'Domestic card' }], supportsManualEntry: true, supportsInternationalToggle: true, supportsCurrencyConversion: true, reverseSupported: true, minimumCharge: '0.50' },
  { market: 'GB', name: 'United Kingdom', currency: 'GBP', classifications: [
    { value: 'standard-uk-card', label: 'Standard UK card' }, { value: 'premium-uk-card', label: 'Premium UK card' },
    { value: 'eea-card', label: 'EEA card' }, { value: 'international-card', label: 'International card' },
  ], supportsManualEntry: false, supportsInternationalToggle: false, supportsCurrencyConversion: true, reverseSupported: true, minimumCharge: '0.30' },
  { market: 'CA', name: 'Canada', currency: 'CAD', classifications: [{ value: 'domestic-card', label: 'Domestic card' }], supportsManualEntry: true, supportsInternationalToggle: true, supportsCurrencyConversion: true, reverseSupported: true, minimumCharge: '0.50' },
  { market: 'AU', name: 'Australia', currency: 'AUD', classifications: [
    { value: 'domestic-card', label: 'Domestic card' }, { value: 'international-card', label: 'International card' },
  ], supportsManualEntry: false, supportsInternationalToggle: false, supportsCurrencyConversion: true, reverseSupported: true, minimumCharge: '0.50' },
  { market: 'IN', name: 'India', currency: 'INR', classifications: [
    { value: 'domestic-visa-mastercard', label: 'India-issued Visa or Mastercard credit card' },
    { value: 'international-visa-mastercard', label: 'International Visa or Mastercard (INR)' },
    { value: 'international-amex', label: 'International American Express (INR)' },
  ], supportsManualEntry: false, supportsInternationalToggle: false, supportsCurrencyConversion: false, reverseSupported: false, minimumCharge: '0.50' },
];

export type StripeCalculationInput = {
  mode: StripeMode;
  pricingMode: StripePricingMode;
  market: StripeMarket;
  classification: string;
  amount: string;
  manualEntry: boolean;
  internationalCard: boolean;
  currencyConversion: boolean;
  customPercentage: string;
  customFixed: string;
  customExtraPercentage: string;
  additionalCosts: string;
  monthlyTransactions: string;
};

export type StripeCalculationValue = {
  mode: StripeMode;
  pricingMode: StripePricingMode;
  market: StripeMarket;
  marketName: string;
  classification: string;
  currency: BusinessCurrencyCode;
  ruleVersion: string;
  verificationDate: string | null;
  rateSummary: readonly { label: string; rate: string }[];
  result: FeeCalculationValue | ReverseFeeValue;
  forward: FeeCalculationValue;
  effectiveRate: string;
  monthly: { gross: Money; fees: Money; net: Money } | null;
  annual: { gross: Money; fees: Money; net: Money } | null;
};

function presetFor(market: StripeMarket): StripePreset {
  const preset = stripePresets.find((item) => item.market === market);
  if (!preset) throw new RangeError('Unsupported Stripe account country.');
  return preset;
}

function platformRuleFor(input: StripeCalculationInput, effectiveDate: string): PlatformFeeRuleSet | null {
  const match = lookupPlatformFeeRule({ platformId: 'stripe', market: input.market,
    currency: presetFor(input.market).currency, transactionType: input.classification,
    sellerOrAccountTier: 'standard', effectiveDate }, verifiedPlatformFeeRuleSets);
  return match.kind === 'found' ? match.rule : null;
}

function currentRuleDate(market: StripeMarket): string {
  const timeZone = market === 'AU' ? 'Australia/Sydney' : 'UTC';
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  return ['year', 'month', 'day'].map((type) => parts.find((part) => part.type === type)?.value).join('-');
}

function invalid(...issues: CalculationIssue[]): CalculationResult<StripeCalculationValue> {
  return { kind: 'invalid-input', issues };
}

function parseCount(raw: string): bigint {
  if (!/^\d+$/.test(raw.trim())) throw new TypeError('Monthly transactions must be a whole number.');
  const count = BigInt(raw.trim());
  if (count < 0n || count > 1_000_000n) throw new RangeError('Monthly transactions must be between 0 and 1,000,000.');
  return count;
}

function componentRate(component: { kind: 'percentage'; ratePercent: string }, label: string) {
  return { label, rate: component.ratePercent };
}

function verifiedRuleToEngineRule(
  record: PlatformFeeRuleSet,
  activeConditions: ReadonlySet<string>,
): { rule: FeeRule; rates: readonly { label: string; rate: string }[] } {
  const components: FeeComponent[] = [];
  const rates: { label: string; rate: string }[] = [];
  let combinedPercentage = parseFixedDecimal('0');
  let fixedAmount = '0';
  let taxRate: string | null = null;

  const collect = (component: (typeof record.components)[number], label: string) => {
    if (component.kind === 'conditional') {
      if (activeConditions.has(component.condition)) component.components.forEach((child) => collect(child, component.condition));
      return;
    }
    if (component.kind === 'percentage') {
      combinedPercentage = addDecimals(combinedPercentage, parseFixedDecimal(component.ratePercent));
      rates.push(componentRate(component, label));
    } else if (component.kind === 'fixed') {
      fixedAmount = component.amount;
    } else if (component.kind === 'tax-on-fees') {
      taxRate = component.ratePercent;
      rates.push({ label: component.taxName, rate: component.ratePercent });
    }
  };
  record.components.forEach((component, index) => collect(component, index === 0 ? 'Base card rate' : 'Additional rate'));
  components.push({ id: 'combined-percentage', label: 'Combined percentage fees', kind: 'percentage', rate: percentage(decimalToString(combinedPercentage)), base: 'transaction' });
  if (Number(fixedAmount) !== 0) components.push({ id: 'fixed-fee', label: 'Fixed processing fee', kind: 'fixed', amount: parseMoney(fixedAmount, record.currency) });
  if (taxRate) components.push({ id: 'tax-on-fees', label: 'GST on Stripe fees', kind: 'tax-on-fees', rate: percentage(taxRate) });
  return { rule: { id: `stripe-${record.market}-${record.transactionType}`, version: record.ruleVersion, currency: record.currency, components }, rates };
}

function customRule(input: StripeCalculationInput, currency: BusinessCurrencyCode): { rule: FeeRule; rates: readonly { label: string; rate: string }[] } {
  if (!input.customPercentage.trim()) throw new TypeError('Custom percentage rate is required.');
  const base = parseFixedDecimal(input.customPercentage, { maxScale: 6 });
  const extra = parseFixedDecimal(input.customExtraPercentage.trim() || '0', { maxScale: 6 });
  const combined = addDecimals(base, extra);
  if (base.coefficient < 0n || extra.coefficient < 0n || combined.coefficient >= 100n * 10n ** BigInt(combined.scale)) throw new RangeError('Each custom percentage must be non-negative and their sum below 100%.');
  const customFixed = parseMoney(input.customFixed, currency);
  if (customFixed.minorUnits < 0n) throw new RangeError('Custom fixed fee cannot be negative.');
  return {
    rule: {
      id: `stripe-custom-${currency}`,
      version: 'user-supplied-v1',
      currency,
      components: [
        { id: 'custom-percentage', label: 'User-supplied percentage fees', kind: 'percentage', rate: percentage(decimalToString(combined)), base: 'transaction' },
        { id: 'custom-fixed', label: 'User-supplied fixed fee', kind: 'fixed', amount: customFixed },
      ],
    },
    rates: [
      { label: 'Custom base rate', rate: input.customPercentage },
      ...(Number(input.customExtraPercentage) ? [{ label: 'Custom extra rate', rate: input.customExtraPercentage }] : []),
    ],
  };
}

function effectivePercent(totalFees: Money, gross: Money): string {
  if (gross.minorUnits === 0n) return '—';
  const basisPoints = (totalFees.minorUnits * 1_000_000n + gross.minorUnits / 2n) / gross.minorUnits;
  return `${Number(basisPoints) / 10_000}%`;
}

export function calculateStripeFee(input: StripeCalculationInput, effectiveDate = currentRuleDate(input.market)): CalculationResult<StripeCalculationValue> {
  try {
    const preset = presetFor(input.market);
    if (!preset.classifications.some(({ value }) => value === input.classification)) {
      return invalid({ code: 'incompatible-fields', field: 'classification', message: 'Choose a card classification valid for the selected account country.' });
    }
    if (input.market === 'IN' && input.pricingMode === 'standard' && input.currencyConversion) {
      return { kind: 'unsupported-calculation', issues: [{ code: 'unsupported-model', message: 'Foreign-currency presentment and settlement conversion are outside the INR-only standard estimate.' }] };
    }
    if (input.mode === 'reverse' && input.pricingMode === 'standard' && !preset.reverseSupported) {
      return { kind: 'unsupported-calculation', issues: [{ code: 'unsupported-model', message: 'Reverse mode is unavailable for India because GST on processing fees changes conditionally above INR 2,000.' }] };
    }
    const amount = parseMoney(input.amount, preset.currency);
    const minimumCharge = parseMoney(preset.minimumCharge, preset.currency);
    const maximumMinorUnits = input.market === 'IN' ? 999_999_999n : 99_999_999n;
    if (amount.minorUnits < 0n || amount.minorUnits > maximumMinorUnits) {
      return invalid({ code: 'out-of-range', field: 'amount', message: `Amount must be between 0 and ${formatMoneyForDisplay(moneyFromMinorUnits(preset.currency, maximumMinorUnits))}.` });
    }
    if (input.mode === 'forward' && amount.minorUnits < minimumCharge.minorUnits) {
      return invalid({ code: 'out-of-range', field: 'amount', message: `Stripe's documented minimum charge for ${preset.currency} is ${formatMoneyForDisplay(minimumCharge)}.` });
    }
    const additionalCosts = parseMoney(input.additionalCosts, preset.currency);
    if (additionalCosts.minorUnits < 0n) return invalid({ code: 'non-negative-required', field: 'additionalCosts', message: 'Additional costs cannot be negative.' });
    const activeConditions = new Set<string>();
    if (input.manualEntry && preset.supportsManualEntry) activeConditions.add('manual-entry');
    if (input.internationalCard && preset.supportsInternationalToggle) activeConditions.add('international-card');
    if (input.currencyConversion && preset.supportsCurrencyConversion) activeConditions.add('currency-conversion');
    if (input.market === 'IN' && amount.minorUnits > 200_000n) activeConditions.add('transaction-above-inr-2000');

    const record = input.pricingMode === 'standard' ? platformRuleFor(input, effectiveDate) : null;
    if (input.pricingMode === 'standard' && !record) {
      return { kind: 'unsupported-calculation', issues: [{ code: 'missing-rules', message: 'No verified Stripe rule matches this market and card classification.' }] };
    }
    const resolved = record ? verifiedRuleToEngineRule(record, activeConditions) : customRule(input, preset.currency);
    const calculation = input.mode === 'forward'
      ? calculateFees({ transactionAmount: amount, rule: resolved.rule, additionalCosts: additionalCosts.minorUnits ? [additionalCosts] : undefined })
      : calculateGrossForDesiredNet(amount, resolved.rule);
    if (calculation.kind !== 'success') return calculation;
    const forward = 'forward' in calculation.value ? calculation.value.forward : calculation.value;
    if (forward.transactionAmount.minorUnits < minimumCharge.minorUnits) {
      return invalid({ code: 'out-of-range', field: 'amount', message: `The required gross is below Stripe's documented ${formatMoneyForDisplay(minimumCharge)} minimum charge.` });
    }
    const count = parseCount(input.monthlyTransactions);
    const repeated = (value: Money) => {
      const result = repeatMoney(value, count);
      if (result.kind !== 'success') throw new RangeError(result.issues[0]?.message ?? 'Projection failed.');
      return result.value;
    };
    const monthly = count > 0n ? { gross: repeated(forward.transactionAmount), fees: repeated(forward.totalFees), net: repeated(forward.netProceeds) } : null;
    const annualize = (value: Money) => {
      const result = annualizeMonthly(value);
      if (result.kind !== 'success') throw new RangeError(result.issues[0]?.message ?? 'Annual projection failed.');
      return result.value;
    };
    return {
      ...calculation,
      value: {
        mode: input.mode, pricingMode: input.pricingMode, market: input.market, marketName: preset.name,
        classification: preset.classifications.find(({ value }) => value === input.classification)?.label ?? input.classification,
        currency: preset.currency, ruleVersion: resolved.rule.version, verificationDate: record?.lastVerifiedDate ?? null,
        rateSummary: resolved.rates, result: calculation.value, forward,
        effectiveRate: effectivePercent(forward.totalFees, forward.transactionAmount), monthly,
        annual: monthly ? { gross: annualize(monthly.gross), fees: annualize(monthly.fees), net: annualize(monthly.net) } : null,
      },
    };
  } catch (error) {
    return invalid({ code: 'invalid-number', message: error instanceof Error ? error.message : 'Unable to calculate Stripe fees.' });
  }
}

export function stripePresetFor(market: StripeMarket): StripePreset {
  return presetFor(market);
}
