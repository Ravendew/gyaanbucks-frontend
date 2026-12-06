import { verifiedPlatformFeeRuleSets } from '../../data/platformFeeRules.ts';
import { paypalRateTable, type PayPalMarket } from '../../data/paypalFeeRules.ts';
import { addDecimals, decimalToString, parseFixedDecimal, lookupPlatformFeeRule, calculateFees, calculateGrossForDesiredNet, parseMoney, percentage, repeatMoney, annualizeMonthly, type CalculationResult, type FeeCalculationValue, type FeeRule, type Money, type ReverseFeeValue } from '../../lib/calculators/index.ts';
import type { BusinessCurrencyCode } from '../../data/calculatorRegistry.ts';
export type { PayPalMarket } from '../../data/paypalFeeRules.ts';
export type PayPalCalculationInput = {
  mode: 'forward' | 'reverse'; pricingMode: 'standard' | 'custom'; market: PayPalMarket; classification: string;
  amount: string; customPercentage: string; customFixed: string; customExtraPercentage: string; additionalCosts: string; monthlyTransactions: string;
};
export const paypalPresets = (['US','GB','CA','AU','IN'] as const).map(market => {
  const rows = paypalRateTable.filter(row => row.market === market);
  return { market, name: rows[0].name, currency: rows[0].currency, classifications: rows.map(row => ({ value: row.classification, label: row.label })) };
});
export function paypalPresetFor(market: PayPalMarket) {
  const preset = paypalPresets.find(row => row.market === market);
  if (!preset) throw new RangeError('Unsupported PayPal account country.');
  return preset;
}
export type PayPalCalculationValue = {
  mode: PayPalCalculationInput['mode']; pricingMode: PayPalCalculationInput['pricingMode']; market: PayPalMarket; marketName: string; classification: string;
  currency: BusinessCurrencyCode; ruleVersion: string; verificationDate: string | null; rateSummary: readonly { label: string; rate: string }[];
  result: FeeCalculationValue | ReverseFeeValue; forward: FeeCalculationValue; effectiveRate: string;
  monthly: { gross: Money; fees: Money; net: Money } | null; annual: { gross: Money; fees: Money; net: Money } | null;
};
export const initialPayPalInput: PayPalCalculationInput = { mode: 'forward', pricingMode: 'standard', market: 'US', classification: 'goods-domestic', amount: '100.00', customPercentage: '2.99', customFixed: '0', customExtraPercentage: '0', additionalCosts: '0', monthlyTransactions: '100' };
export function calculatePayPalFee(input: PayPalCalculationInput, effectiveDate = new Date().toISOString().slice(0,10)): CalculationResult<PayPalCalculationValue> {
  try {
    const preset = paypalPresetFor(input.market);
    const classification = preset.classifications.find(row => row.value === input.classification);
    if (!classification) return { kind: 'invalid-input', issues: [{ code: 'incompatible-fields', field: 'classification', message: 'Select a transaction type valid for this market.' }] };
    if (!['forward','reverse'].includes(input.mode) || !['standard','custom'].includes(input.pricingMode)) throw new TypeError('Unsupported mode.');
    const amount = parseMoney(input.amount, preset.currency);
    const maximum = 99_999_999n;
    if (amount.minorUnits <= 0n || amount.minorUnits > maximum) return { kind: 'invalid-input', issues: [{ code: 'out-of-range', field: 'amount', message: 'Enter an amount from 0.01 to 999999.99 in the selected receipt currency.' }] };
    const costs = parseMoney(input.additionalCosts.trim() || '0', preset.currency);
    if (costs.minorUnits < 0n || costs.minorUnits > maximum) return { kind: 'invalid-input', issues: [{ code: 'out-of-range', field: 'additionalCosts', message: 'Additional costs must be non-negative and within the supported bound.' }] };
    if (input.mode === 'reverse' && costs.minorUnits !== 0n) return { kind: 'invalid-input', issues: [{ code: 'incompatible-fields', field: 'additionalCosts', message: 'Reverse mode targets receipts before other business costs. Set additional costs to zero.' }] };
    const countRaw = input.monthlyTransactions.trim();
    if (!/^\d{1,7}$/.test(countRaw) || BigInt(countRaw) > 1_000_000n) return { kind: 'invalid-input', issues: [{ code: 'out-of-range', field: 'monthlyTransactions', message: 'Enter a whole number from 0 to 1,000,000.' }] };
    const count = BigInt(countRaw);
    const lookup = input.pricingMode === 'standard' ? lookupPlatformFeeRule({ platformId: 'paypal', market: input.market, currency: preset.currency, transactionType: input.classification, sellerOrAccountTier: 'standard', effectiveDate }, verifiedPlatformFeeRuleSets) : null;
    if (lookup && lookup.kind !== 'found') return { kind: 'missing-verified-rules', issues: lookup.issues };
    const record = lookup?.kind === 'found' ? lookup.rule : null;
    const rate = record?.components.find(c => c.kind === 'percentage');
    const fixed = record?.components.find(c => c.kind === 'fixed');
    if (record && (!rate || !fixed || record.components.length !== 2)) return { kind: 'unsupported-calculation', issues: [{ code: 'unsupported-model', message: 'This fee model is not supported.' }] };
    const base = parseFixedDecimal(rate?.ratePercent ?? input.customPercentage, { maxScale: 6 });
    const extra = parseFixedDecimal(record ? '0' : input.customExtraPercentage.trim() || '0', { maxScale: 6 });
    const combined = addDecimals(base, extra);
    if (base.coefficient < 0n || extra.coefficient < 0n || combined.coefficient >= 100n * 10n ** BigInt(combined.scale)) throw new RangeError('Fee rates must be non-negative and total less than 100%.');
    const fixedMoney = parseMoney(fixed?.amount ?? input.customFixed, preset.currency);
    if (fixedMoney.minorUnits < 0n || fixedMoney.minorUnits > maximum) throw new RangeError('Fixed fee is outside the supported range.');
    const rule: FeeRule = { id: `paypal-${input.market}-${input.classification}`, version: record?.ruleVersion ?? 'user-supplied-v1', currency: preset.currency, components: [
      { id: 'percentage', label: 'Percentage transaction fee', kind: 'percentage', rate: percentage(decimalToString(combined)), base: 'transaction' },
      { id: 'fixed', label: 'Fixed transaction fee', kind: 'fixed', amount: fixedMoney },
    ] };
    const calculation = input.mode === 'forward' ? calculateFees({ transactionAmount: amount, rule, additionalCosts: costs.minorUnits ? [costs] : undefined }) : calculateGrossForDesiredNet(amount, rule);
    if (calculation.kind !== 'success') return calculation;
    const forward = 'forward' in calculation.value ? calculation.value.forward : calculation.value;
    if (forward.transactionAmount.minorUnits > maximum) return { kind: 'invalid-input', issues: [{ code: 'out-of-range', field: 'amount', message: 'Required charge exceeds the supported calculator limit.' }] };
    const repeat = (money: Money) => { const r = repeatMoney(money, count); if (r.kind !== 'success') throw new RangeError('Monthly projection exceeds supported limits.'); return r.value; };
    const yearly = (money: Money) => { const r = annualizeMonthly(money); if (r.kind !== 'success') throw new RangeError('Annual projection exceeds supported limits.'); return r.value; };
    const monthly = count ? { gross: repeat(forward.transactionAmount), fees: repeat(forward.totalFees), net: repeat(forward.netProceeds) } : null;
    const effective = (forward.totalFees.minorUnits * 1_000_000n + forward.transactionAmount.minorUnits / 2n) / forward.transactionAmount.minorUnits;
    return { ...calculation, value: { mode: input.mode, pricingMode: input.pricingMode, market: input.market, marketName: preset.name, classification: classification.label, currency: preset.currency, ruleVersion: rule.version, verificationDate: record?.lastVerifiedDate ?? null, rateSummary: [{ label: record ? 'Combined public percentage' : 'Combined custom percentage', rate: decimalToString(combined) }], result: calculation.value, forward, effectiveRate: `${Number(effective)/10000}%`, monthly, annual: monthly ? { gross: yearly(monthly.gross), fees: yearly(monthly.fees), net: yearly(monthly.net) } : null } };
  } catch (error) { return { kind: 'invalid-input', issues: [{ code: 'invalid-number', message: error instanceof Error ? error.message : 'Unable to calculate PayPal fees.' }] }; }
}
