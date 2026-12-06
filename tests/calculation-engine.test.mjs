import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addMoney,
  annualRecurringRevenueFromMrr,
  annualizeMonthly,
  averageOrderValue,
  breakEvenRevenue,
  breakEvenRoas,
  breakEvenUnits,
  calculateFees,
  calculateGrossForDesiredNet,
  calculateMarginAndMarkup,
  calculateProfitability,
  compareMoneyScenarios,
  compoundMoneyProjection,
  conversionRate,
  creatorRevenueFromRpm,
  customerAcquisitionCost,
  customerChurnRate,
  customerLifetimeValue,
  decimalToString,
  divideAndRound,
  emailMarketingRoi,
  engagementRate,
  formatMoneyForDisplay,
  grossRevenueChurnRate,
  inventoryCoverageDays,
  lookupPlatformFeeRule,
  moneyToDecimalString,
  monthlyRecurringRevenue,
  parseFixedDecimal,
  parseMoney,
  percentage,
  percentageToRate,
  reorderPoint,
  requiredFreelanceHourlyRate,
  returnOnAdSpend,
  sellingPriceForTargetMargin,
  serializeMoney,
  simplifiedSafetyStock,
  sponsorshipPriceFromCpm,
  userSuppliedTaxReserve,
  utilizationRate,
  validateNumericInput,
  validatePlatformFeeRuleSet,
  validateSameCurrency,
  validateTaxCalculationRequest,
  verifiedTaxRuleRequirements,
} from '../src/lib/calculators/index.ts';
import { verifiedPlatformFeeRuleSets } from '../src/data/platformFeeRules.ts';

const usd = (value) => parseMoney(value, 'USD');
const eur = (value) => parseMoney(value, 'EUR');
const decimal = (value) => parseFixedDecimal(value);

const simpleFeeRule = {
  id: 'synthetic-simple-fee',
  version: 'test-v1',
  currency: 'USD',
  components: [
    { id: 'percentage', label: 'Synthetic percentage', kind: 'percentage', rate: percentage('2.9'), base: 'transaction' },
    { id: 'fixed', label: 'Synthetic fixed amount', kind: 'fixed', amount: usd('0.30') },
  ],
};

test('fixed decimal parsing is exact and does not use binary floating point', () => {
  assert.deepEqual(parseFixedDecimal('0.10'), { coefficient: 1n, scale: 1 });
  assert.deepEqual(parseFixedDecimal('-123.4500'), { coefficient: -12345n, scale: 2 });
  assert.equal(decimalToString(parseFixedDecimal('9999999999999999.99'), 2), '9999999999999999.99');
});

test('fixed decimal parsing rejects exponents, separators, long and over-precision inputs', () => {
  assert.throws(() => parseFixedDecimal('1e3'), /plain decimal/);
  assert.throws(() => parseFixedDecimal('1,000'), /plain decimal/);
  assert.throws(() => parseFixedDecimal('1.234', { maxScale: 2 }), /maximum of 2/);
  assert.throws(() => parseFixedDecimal('1'.repeat(65)), /too long/);
});

test('documented rounding modes handle positive and negative halves deterministically', () => {
  assert.equal(divideAndRound(5n, 2n, 'half-away-from-zero'), 3n);
  assert.equal(divideAndRound(-5n, 2n, 'half-away-from-zero'), -3n);
  assert.equal(divideAndRound(5n, 2n, 'half-even'), 2n);
  assert.equal(divideAndRound(7n, 2n, 'half-even'), 4n);
  assert.equal(divideAndRound(-5n, 2n, 'toward-zero'), -2n);
  assert.equal(divideAndRound(1n, 3n, 'away-from-zero'), 1n);
});

test('money parsing uses exact currency minor units and preserves negative values', () => {
  assert.equal(usd('0.01').minorUnits, 1n);
  assert.equal(usd('-12.34').minorUnits, -1234n);
  assert.equal(moneyToDecimalString(usd('12.30')), '12.30');
  assert.deepEqual(serializeMoney(usd('12.30')), {
    currency: 'USD', minorUnits: '1230', scale: 2, decimal: '12.30',
  });
  assert.throws(() => usd('0.001'), /maximum of 2/);
});

test('money operations reject mixed currencies', () => {
  assert.throws(() => addMoney(usd('1'), eur('1')), /same currency/);
  const issue = validateSameCurrency([usd('1'), eur('1')]);
  assert.equal(issue?.code, 'currency-mismatch');
});

test('percentage input and decimal rate are distinct representations', () => {
  const percent = percentage('2.9');
  assert.equal(percent.representation, 'percent');
  assert.equal(decimalToString(percentageToRate(percent).value), '0.029');
});

test('numeric validation distinguishes empty, intermediate, invalid and valid decimal states', () => {
  assert.equal(validateNumericInput('', { required: true }).state, 'empty');
  assert.equal(validateNumericInput('-').state, 'intermediate');
  assert.equal(validateNumericInput('12.').state, 'intermediate');
  assert.equal(validateNumericInput('NaN').state, 'invalid');
  assert.equal(validateNumericInput('Infinity').state, 'invalid');
  assert.equal(validateNumericInput('1e3').state, 'invalid');
  assert.equal(validateNumericInput('12.50').state, 'valid');
});

test('numeric validation reports precision, integer and range errors without clamping', () => {
  assert.equal(validateNumericInput('1.234', { maximumScale: 2 }).state, 'unsupported-precision');
  assert.equal(validateNumericInput('1.2', { integerOnly: true }).state, 'invalid');
  assert.equal(validateNumericInput('-1', { nonNegative: true }).state, 'out-of-range');
  assert.equal(validateNumericInput('101', { maximum: '100' }).state, 'out-of-range');
});

test('synthetic percentage plus fixed fee matches independently calculated example', () => {
  const result = calculateFees({ transactionAmount: usd('1000'), rule: simpleFeeRule });
  assert.equal(result.kind, 'success');
  assert.equal(result.value.components[0].amount.minorUnits, 2900n);
  assert.equal(result.value.totalFees.minorUnits, 2930n);
  assert.equal(result.value.netProceeds.minorUnits, 97070n);
  assert.equal(result.value.transactionAmount.minorUnits, result.value.netProceeds.minorUnits + result.value.totalFees.minorUnits);
});

test('fee engine is deterministic for repeated identical inputs', () => {
  const serialized = new Set();
  for (let index = 0; index < 25; index += 1) {
    const result = calculateFees({ transactionAmount: usd('1000'), rule: simpleFeeRule });
    assert.equal(result.kind, 'success');
    serialized.add(JSON.stringify({
      total: result.value.totalFees.minorUnits.toString(),
      net: result.value.netProceeds.minorUnits.toString(),
    }));
  }
  assert.equal(serialized.size, 1);
});

test('fee minimum and maximum caps apply after component rounding', () => {
  const rule = {
    id: 'synthetic-capped', version: 'test-v1', currency: 'USD',
    components: [{
      id: 'capped', label: 'Capped fee', kind: 'percentage', rate: percentage('1'), base: 'transaction',
      minimum: usd('2'), maximum: usd('5'),
    }],
  };
  const low = calculateFees({ transactionAmount: usd('100'), rule });
  const high = calculateFees({ transactionAmount: usd('1000'), rule });
  assert.equal(low.kind, 'success');
  assert.equal(high.kind, 'success');
  assert.equal(low.value.totalFees.minorUnits, 200n);
  assert.equal(high.value.totalFees.minorUnits, 500n);
});

test('tiered fee engine respects progressive boundaries', () => {
  const rule = {
    id: 'synthetic-tiered', version: 'test-v1', currency: 'USD',
    components: [{
      id: 'tiered', label: 'Tiered fee', kind: 'tiered', base: 'transaction',
      tiers: [
        { upTo: usd('100'), rate: percentage('10') },
        { upTo: null, rate: percentage('20') },
      ],
    }],
  };
  const boundary = calculateFees({ transactionAmount: usd('100'), rule });
  const above = calculateFees({ transactionAmount: usd('150'), rule });
  assert.equal(boundary.kind, 'success');
  assert.equal(above.kind, 'success');
  assert.equal(boundary.value.totalFees.minorUnits, 1000n);
  assert.equal(above.value.totalFees.minorUnits, 2000n);
});

test('conditional fees and tax-on-fees use explicit ordering', () => {
  const rule = {
    id: 'synthetic-conditional-tax', version: 'test-v1', currency: 'USD',
    components: [
      { id: 'base', label: 'Base fee', kind: 'fixed', amount: usd('10') },
      {
        id: 'condition', label: 'Optional condition', kind: 'conditional', conditionId: 'extra-service',
        components: [{ id: 'extra', label: 'Extra fee', kind: 'fixed', amount: usd('5') }],
      },
      { id: 'tax', label: 'Tax on fees', kind: 'tax-on-fees', rate: percentage('10') },
    ],
  };
  const inactive = calculateFees({ transactionAmount: usd('100'), rule });
  const active = calculateFees({ transactionAmount: usd('100'), rule, activeConditions: ['extra-service'] });
  assert.equal(inactive.kind, 'success');
  assert.equal(active.kind, 'success');
  assert.equal(inactive.value.totalFees.minorUnits, 1100n);
  assert.equal(active.value.totalFees.minorUnits, 1650n);
});

test('custom fee bases are explicit and cannot mix currencies', () => {
  const rule = {
    id: 'synthetic-custom-base', version: 'test-v1', currency: 'USD',
    components: [{ id: 'shipping-fee', label: 'Shipping-base fee', kind: 'percentage', rate: percentage('5'), base: 'shipping' }],
  };
  const result = calculateFees({ transactionAmount: usd('100'), feeBases: { shipping: usd('20') }, rule });
  assert.equal(result.kind, 'success');
  assert.equal(result.value.totalFees.minorUnits, 100n);
  assert.equal(calculateFees({ transactionAmount: usd('100'), feeBases: { shipping: eur('20') }, rule }).kind, 'invalid-input');
});

test('reverse fee example finds the minimum gross that satisfies desired net', () => {
  const result = calculateGrossForDesiredNet(usd('100'), simpleFeeRule);
  assert.equal(result.kind, 'success');
  assert.equal(moneyToDecimalString(result.value.requiredGross), '103.30');
  assert.equal(moneyToDecimalString(result.value.forward.netProceeds), '100.00');
  const previous = calculateFees({ transactionAmount: usd('103.29'), rule: simpleFeeRule });
  assert.equal(previous.kind, 'success');
  assert.equal(previous.value.netProceeds.minorUnits, 9999n);
});

test('reverse fee handles zero rates and rejects invalid rates or rule currencies', () => {
  const noFee = { id: 'zero', version: '1', currency: 'USD', components: [] };
  const zero = calculateGrossForDesiredNet(usd('100'), noFee);
  assert.equal(zero.kind, 'success');
  assert.equal(zero.value.requiredGross.minorUnits, 10000n);
  const impossible = {
    id: 'impossible', version: '1', currency: 'USD',
    components: [{ id: 'all', label: 'All', kind: 'percentage', rate: percentage('100'), base: 'transaction' }],
  };
  assert.equal(calculateGrossForDesiredNet(usd('100'), impossible).kind, 'invalid-input');
  const negativeRate = {
    id: 'negative', version: '1', currency: 'USD',
    components: [{ id: 'credit', label: 'Credit', kind: 'percentage', rate: percentage('-1'), base: 'transaction' }],
  };
  assert.equal(calculateGrossForDesiredNet(usd('100'), negativeRate).kind, 'invalid-input');
  const mixedCurrency = {
    id: 'mixed', version: '1', currency: 'USD',
    components: [{ id: 'fixed', label: 'Fixed', kind: 'fixed', amount: eur('1') }],
  };
  assert.equal(calculateGrossForDesiredNet(usd('100'), mixedCurrency).kind, 'invalid-input');
});

test('reverse fee returns unsupported state for tiered and capped models', () => {
  const capped = {
    id: 'capped', version: '1', currency: 'USD',
    components: [{ id: 'fee', label: 'Fee', kind: 'percentage', rate: percentage('2'), base: 'transaction', maximum: usd('10') }],
  };
  assert.equal(calculateGrossForDesiredNet(usd('100'), capped).kind, 'unsupported-calculation');
});

test('profitability example returns profit 300 and margin 30%', () => {
  const result = calculateProfitability(usd('1000'), [usd('700')], { completeCostModel: true });
  assert.equal(result.kind, 'success');
  assert.equal(result.value.profit.minorUnits, 30000n);
  assert.equal(decimalToString(result.value.profitMarginPercent), '30');
});

test('margin and markup remain distinct', () => {
  const result = calculateMarginAndMarkup(usd('80'), usd('100'));
  assert.equal(result.kind, 'success');
  assert.equal(result.value.profit.minorUnits, 2000n);
  assert.equal(decimalToString(result.value.marginPercent), '20');
  assert.equal(decimalToString(result.value.markupPercent), '25');
});

test('target margin, break-even units and revenue handle boundaries', () => {
  const price = sellingPriceForTargetMargin(usd('80'), percentage('20'));
  assert.equal(price.kind, 'success');
  assert.equal(price.value.minorUnits, 10000n);
  assert.equal(sellingPriceForTargetMargin(usd('80'), percentage('100')).kind, 'invalid-input');
  const units = breakEvenUnits(usd('1000'), usd('25'));
  assert.equal(units.kind, 'success');
  assert.equal(units.value, 40n);
  assert.equal(breakEvenUnits(usd('1000'), usd('0')).kind, 'undefined-result');
  const revenue = breakEvenRevenue(usd('1000'), percentage('25'));
  assert.equal(revenue.kind, 'success');
  assert.equal(revenue.value.minorUnits, 400000n);
});

test('break-even ROAS at 25% contribution margin is 4.0x', () => {
  const result = breakEvenRoas(percentage('25'));
  assert.equal(result.kind, 'success');
  assert.equal(decimalToString(result.value), '4');
  assert.equal(breakEvenRoas(percentage('0')).kind, 'undefined-result');
});

test('ROAS and email ROI reject zero denominators and mixed currencies', () => {
  assert.equal(returnOnAdSpend(usd('100'), usd('0')).kind, 'undefined-result');
  assert.equal(returnOnAdSpend(usd('100'), eur('10')).kind, 'invalid-input');
  assert.equal(emailMarketingRoi(usd('100'), usd('0')).kind, 'undefined-result');
});

test('CAC example equals 50 and AOV example equals 40', () => {
  const cac = customerAcquisitionCost(usd('5000'), 100n);
  const aov = averageOrderValue(usd('12000'), 300n);
  assert.equal(cac.kind, 'success');
  assert.equal(aov.kind, 'success');
  assert.equal(cac.value.minorUnits, 5000n);
  assert.equal(aov.value.minorUnits, 4000n);
});

test('conversion and churn models identify their denominator and undefined states', () => {
  const conversion = conversionRate(25n, 1000n);
  const customerChurn = customerChurnRate(5n, 100n);
  const revenueChurn = grossRevenueChurnRate(usd('500'), usd('10000'));
  assert.equal(conversion.kind, 'success');
  assert.equal(customerChurn.kind, 'success');
  assert.equal(revenueChurn.kind, 'success');
  assert.equal(decimalToString(conversion.value), '2.5');
  assert.equal(decimalToString(customerChurn.value), '5');
  assert.equal(decimalToString(revenueChurn.value), '5');
  assert.equal(conversionRate(1n, 0n).kind, 'undefined-result');
});

test('MRR and annualized ARR are explicit and currency-safe', () => {
  const mrr = monthlyRecurringRevenue([usd('10'), usd('15')]);
  assert.equal(mrr.kind, 'success');
  assert.equal(mrr.value.minorUnits, 2500n);
  const arr = annualRecurringRevenueFromMrr(mrr.value);
  assert.equal(arr.kind, 'success');
  assert.equal(arr.value.minorUnits, 30000n);
  assert.equal(monthlyRecurringRevenue([usd('1'), eur('1')]).kind, 'invalid-input');
});

test('LTV models remain explicitly distinguished', () => {
  const simple = customerLifetimeValue(usd('20'), decimal('12'), 'simple-lifetime-revenue');
  const adjusted = customerLifetimeValue(usd('20'), decimal('12'), 'gross-margin-adjusted', percentage('50'));
  assert.equal(simple.kind, 'success');
  assert.equal(adjusted.kind, 'success');
  assert.equal(simple.value.minorUnits, 24000n);
  assert.equal(adjusted.value.minorUnits, 12000n);
});

test('freelancer utilization example is 75% and hourly rate separates expenses', () => {
  const utilization = utilizationRate(120n, 160n);
  assert.equal(utilization.kind, 'success');
  assert.equal(decimalToString(utilization.value), '75');
  const rate = requiredFreelanceHourlyRate(usd('80000'), usd('20000'), 1000n);
  assert.equal(rate.kind, 'success');
  assert.equal(rate.value.minorUnits, 10000n);
});

test('user-supplied tax reserve is not a statutory tax calculation', () => {
  const reserve = userSuppliedTaxReserve(usd('1000'), percentage('25'));
  assert.equal(reserve.kind, 'success');
  assert.equal(reserve.value.minorUnits, 25000n);
  assert.match(reserve.assumptions[0], /not a statutory tax calculation/);
});

test('creator RPM example returns 400 from user-provided RPM', () => {
  const result = creatorRevenueFromRpm(100000n, usd('4'));
  assert.equal(result.kind, 'success');
  assert.equal(result.value.minorUnits, 40000n);
  assert.match(result.assumptions[0], /user/);
});

test('creator sponsorship and engagement models keep user assumptions and bases explicit', () => {
  const sponsorship = sponsorshipPriceFromCpm(50000n, usd('20'));
  assert.equal(sponsorship.kind, 'success');
  assert.equal(sponsorship.value.minorUnits, 100000n);
  const engagement = engagementRate(500n, 10000n, 'reach');
  assert.equal(engagement.kind, 'success');
  assert.equal(decimalToString(engagement.value), '5');
  assert.match(engagement.methodologyId, /reach/);
});

test('inventory reorder example equals 250 whole units', () => {
  const result = reorderPoint(decimal('20'), decimal('10'), decimal('50'));
  assert.equal(result.kind, 'success');
  assert.equal(result.value, 250n);
});

test('inventory models distinguish simplified safety stock and coverage', () => {
  const safety = simplifiedSafetyStock(decimal('30'), decimal('12'), decimal('20'), decimal('10'));
  assert.equal(safety.kind, 'success');
  assert.equal(decimalToString(safety.value), '160');
  const coverage = inventoryCoverageDays(decimal('500'), decimal('20'));
  assert.equal(coverage.kind, 'success');
  assert.equal(decimalToString(coverage.value), '25');
  assert.equal(inventoryCoverageDays(decimal('500'), decimal('0')).kind, 'undefined-result');
});

test('projection utilities distinguish annualization, compounding and scenario deltas', () => {
  const annual = annualizeMonthly(usd('100'));
  assert.equal(annual.kind, 'success');
  assert.equal(annual.value.minorUnits, 120000n);
  assert.match(annual.assumptions[0], /not a growth forecast/);
  const compound = compoundMoneyProjection(usd('100'), percentage('10'), 2);
  assert.equal(compound.kind, 'success');
  assert.equal(compound.value.at(-1).amount.minorUnits, 12100n);
  const delta = compareMoneyScenarios(usd('100'), usd('125'));
  assert.equal(delta.kind, 'success');
  assert.equal(delta.value.absoluteDelta.minorUnits, 2500n);
  assert.equal(decimalToString(delta.value.percentageDelta), '25');
});

const syntheticRuleRecord = (overrides = {}) => ({
  platformId: 'synthetic-platform',
  ruleVersion: '2026-test-v1',
  market: 'US',
  currency: 'USD',
  transactionType: 'synthetic-sale',
  sellerOrAccountTier: null,
  components: [{ kind: 'percentage', ratePercent: '2.9', appliesTo: 'transaction' }],
  effectiveFrom: '2026-01-01',
  effectiveTo: '2026-12-31',
  lastVerifiedDate: '2026-01-01',
  officialSourceTitle: 'Synthetic test source',
  officialSourceUrl: 'https://example.test/synthetic-rule',
  sourceVerificationStatus: 'verified',
  assumptions: [],
  exclusionsAndLimitations: [],
  ...overrides,
});

const syntheticLookup = {
  platformId: 'synthetic-platform', market: 'US', currency: 'USD',
  transactionType: 'synthetic-sale', sellerOrAccountTier: null, effectiveDate: '2026-06-01',
};

test('verified production fee collection contains only reviewed Stripe, PayPal, eBay, Etsy, Shopify, Depop and Amazon rules', () => {
  assert.equal(verifiedPlatformFeeRuleSets.filter(r => r.platformId === 'stripe').length, 13);
  assert.equal(verifiedPlatformFeeRuleSets.filter(r => r.platformId === 'paypal').length, 15);
  assert.equal(verifiedPlatformFeeRuleSets.length, 73);
  assert(verifiedPlatformFeeRuleSets.every((rule) => ['stripe','paypal','ebay','etsy','shopify','depop','amazon'].includes(rule.platformId) && rule.sourceVerificationStatus === 'verified'));
  assert.deepEqual(verifiedTaxRuleRequirements, []);
});

test('rule lookup requires exact market, currency, transaction, tier and effective date', () => {
  assert.equal(lookupPlatformFeeRule(syntheticLookup, [syntheticRuleRecord()]).kind, 'found');
  assert.equal(lookupPlatformFeeRule({ ...syntheticLookup, market: 'GB' }, [syntheticRuleRecord()]).kind, 'missing');
  assert.equal(lookupPlatformFeeRule({ ...syntheticLookup, currency: 'EUR' }, [syntheticRuleRecord()]).kind, 'missing');
  assert.equal(lookupPlatformFeeRule({ ...syntheticLookup, effectiveDate: '2027-01-01' }, [syntheticRuleRecord()]).kind, 'missing');
});

test('rule lookup rejects invalid dates and conflicting versions', () => {
  assert.equal(lookupPlatformFeeRule({ ...syntheticLookup, effectiveDate: '2026-02-30' }, []).kind, 'invalid-query');
  const conflict = lookupPlatformFeeRule(syntheticLookup, [
    syntheticRuleRecord({ ruleVersion: 'v1' }),
    syntheticRuleRecord({ ruleVersion: 'v2' }),
  ]);
  assert.equal(conflict.kind, 'conflict');
});

test('rule validation rejects invalid periods, decimal fields and missing source metadata', () => {
  const invalid = syntheticRuleRecord({
    effectiveFrom: '2026-12-31', effectiveTo: '2026-01-01',
    officialSourceTitle: '', officialSourceUrl: 'http://example.test',
    components: [{ kind: 'fixed', amount: 'not-a-number' }],
  });
  const issues = validatePlatformFeeRuleSet(invalid);
  assert(issues.some((issue) => issue.code === 'invalid-rule-period'));
  assert(issues.some((issue) => issue.code === 'invalid-number'));
  assert(issues.some((issue) => issue.code === 'missing-rules'));
});

test('future tax request validation returns missing rules without calculating tax', () => {
  const issues = validateTaxCalculationRequest({
    jurisdiction: 'US', taxYear: 2026, filingStatus: 'single',
    taxableAmount: usd('100000'), deductionAssumptions: [],
  }, undefined);
  assert(issues.some((issue) => issue.code === 'missing-rules'));
});

test('very small and large bounded money values remain exact', () => {
  assert.equal(usd('0.01').minorUnits, 1n);
  const large = usd('9999999999999999.99');
  assert.equal(moneyToDecimalString(large), '9999999999999999.99');
  assert.equal(formatMoneyForDisplay(large), 'USD 9999999999999999.99');
});
