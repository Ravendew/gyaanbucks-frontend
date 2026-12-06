import assert from 'node:assert/strict';
import test from 'node:test';
import { verifiedPlatformFeeRuleSets } from '../src/data/platformFeeRules.ts';
import { calculateFees, moneyFromMinorUnits } from '../src/lib/calculators/index.ts';
import { validatePlatformFeeRuleSet } from '../src/lib/calculators/ruleVersioning.ts';
import { validatePublicationCandidate } from '../src/lib/calculatorPublishing/validation.ts';
import { buildCalculatorApplicationData, buildCalculatorWebPageData, buildFaqData, validateStructuredData } from '../src/lib/calculatorPublishing/structuredData.ts';
import { publishedCalculators } from '../src/data/calculatorRegistry.ts';
import { proposedBusinessCalculators } from '../src/data/businessCalculatorPlan.ts';
import { calculateStripeFee, stripePresets } from '../src/features/stripeFeeCalculator/stripeFeeCalculator.ts';
import { stripeFeePublicationCandidate, stripeFeeSeo, stripeFeeSources } from '../src/features/stripeFeeCalculator/publication.ts';

const base = {
  mode: 'forward', pricingMode: 'standard', market: 'US', classification: 'domestic-card', amount: '100.00',
  manualEntry: false, internationalCard: false, currencyConversion: false,
  customPercentage: '2.9', customFixed: '0.30', customExtraPercentage: '0', additionalCosts: '0', monthlyTransactions: '100',
};

function success(input = {}, date = '2026-12-05') {
  const result = calculateStripeFee({ ...base, ...input }, date);
  assert.equal(result.kind, 'success', result.issues?.[0]?.message);
  return result.value;
}

test('all automatic presets have exact verified rules and two-decimal currencies', () => {
  assert.deepEqual(stripePresets.map(({ market }) => market), ['US', 'GB', 'CA', 'AU', 'IN']);
  assert.equal(verifiedPlatformFeeRuleSets.filter(r => r.platformId === 'stripe').length, 13);
  for (const rule of verifiedPlatformFeeRuleSets.filter(r => r.platformId === 'stripe')) {
    assert.deepEqual(validatePlatformFeeRuleSet(rule), []);
    assert.equal(rule.reviewStatus, 'verified-current');
    assert.equal(rule.lastVerifiedDate, '2026-12-05');
    assert.match(rule.officialSourceUrl, /^https:\/\/(stripe\.com|support\.stripe\.com)/);
  }
});

test('US domestic forward examples reconcile independently', () => {
  const hundred = success();
  assert.equal(hundred.forward.totalFees.minorUnits, 320n);
  assert.equal(hundred.forward.netProceeds.minorUnits, 9680n);
  const thousand = success({ amount: '1000.00', monthlyTransactions: '0' });
  assert.equal(thousand.forward.totalFees.minorUnits, 2930n);
  assert.equal(thousand.forward.netProceeds.minorUnits, 97070n);
});

test('US surcharges combine before nearest-cent rounding', () => {
  const value = success({ manualEntry: true, internationalCard: true, currencyConversion: true });
  assert.equal(value.forward.totalFees.minorUnits, 620n); // 5.9% + 0.30
  assert.equal(value.forward.netProceeds.minorUnits, 9380n);
  assert.equal(value.rateSummary.length, 4);
});

test('fractional-cent percentage fees round half away from zero', () => {
  const value = success({ amount: '0.50', monthlyTransactions: '0' });
  assert.equal(value.forward.components[0].amount.minorUnits, 1n); // 1.45 cents -> 1 cent
  const half = success({ pricingMode: 'custom', amount: '1.00', customPercentage: '2.5', customFixed: '0', monthlyTransactions: '0' });
  assert.equal(half.forward.totalFees.minorUnits, 3n); // 2.5 cents -> 3 cents
});

test('US reverse result is forward-consistent and minimal', () => {
  const value = success({ mode: 'reverse', amount: '100.00', monthlyTransactions: '0' });
  assert.equal(value.result.requiredGross.minorUnits, 10330n);
  assert.equal(value.forward.netProceeds.minorUnits, 10000n);
  const prior = calculateFees({ transactionAmount: moneyFromMinorUnits('USD', 10329n), rule: {
    id: 'independent-us-check', version: 'v1', currency: 'USD', components: [
      { id: 'rate', label: 'Rate', kind: 'percentage', rate: { value: { coefficient: 29n, scale: 1 }, representation: 'percent' }, base: 'transaction' },
      { id: 'fixed', label: 'Fixed', kind: 'fixed', amount: moneyFromMinorUnits('USD', 30n) },
    ],
  } });
  assert.equal(prior.kind, 'success');
  assert.equal(prior.value.netProceeds.minorUnits, 9999n);
});

test('monthly and annual projections repeat rounded transactions', () => {
  const value = success();
  assert.equal(value.monthly.gross.minorUnits, 1_000_000n);
  assert.equal(value.monthly.fees.minorUnits, 32_000n);
  assert.equal(value.monthly.net.minorUnits, 968_000n);
  assert.equal(value.annual.fees.minorUnits, 384_000n);
});

test('UK classifications use distinct verified public models', () => {
  const standard = success({ market: 'GB', classification: 'standard-uk-card', amount: '100.00', monthlyTransactions: '0' });
  const premium = success({ market: 'GB', classification: 'premium-uk-card', amount: '100.00', monthlyTransactions: '0' });
  const eea = success({ market: 'GB', classification: 'eea-card', amount: '100.00', monthlyTransactions: '0' });
  const international = success({ market: 'GB', classification: 'international-card', amount: '100.00', monthlyTransactions: '0' });
  assert.deepEqual([standard.forward.totalFees.minorUnits, premium.forward.totalFees.minorUnits, eea.forward.totalFees.minorUnits, international.forward.totalFees.minorUnits], [170n, 300n, 270n, 335n]);
});

test('Canada international and conversion additions are market-specific', () => {
  const value = success({ market: 'CA', classification: 'domestic-card', internationalCard: true, currencyConversion: true, amount: '100.00', monthlyTransactions: '0' });
  assert.equal(value.forward.totalFees.minorUnits, 600n); // 5.7% + CA$0.30
});

test('Australia domestic and international fees include fixed amount', () => {
  assert.equal(success({ market: 'AU', classification: 'domestic-card', amount: '100.00', monthlyTransactions: '0' }).forward.totalFees.minorUnits, 195n);
  assert.equal(success({ market: 'AU', classification: 'international-card', amount: '100.00', monthlyTransactions: '0' }).forward.totalFees.minorUnits, 380n);
});

test('India applies GST on fees only above INR 2,000', () => {
  const boundary = success({ market: 'IN', classification: 'domestic-visa-mastercard', amount: '2000.00', monthlyTransactions: '0' });
  const above = success({ market: 'IN', classification: 'domestic-visa-mastercard', amount: '2000.01', monthlyTransactions: '0' });
  assert.equal(boundary.forward.totalFees.minorUnits, 4000n);
  assert.equal(above.forward.totalFees.minorUnits, 4720n); // INR 40.00 processing + INR 7.20 GST
  assert.equal(above.forward.components.at(-1).label, 'GST on Stripe fees');
});

test('India reverse mode refuses conditional tax-on-fee model', () => {
  const result = calculateStripeFee({ ...base, mode: 'reverse', market: 'IN', classification: 'domestic-visa-mastercard', amount: '1000.00' });
  assert.equal(result.kind, 'unsupported-calculation');
  assert.match(result.issues[0].message, /GST/);
});

test('custom pricing is user-supplied and supports extra rate and zero fee', () => {
  const value = success({ pricingMode: 'custom', customPercentage: '2', customExtraPercentage: '1', customFixed: '0.25', amount: '100.00', monthlyTransactions: '0' });
  assert.equal(value.ruleVersion, 'user-supplied-v1');
  assert.equal(value.verificationDate, null);
  assert.equal(value.forward.totalFees.minorUnits, 325n);
  const zero = success({ pricingMode: 'custom', customPercentage: '0', customExtraPercentage: '0', customFixed: '0', amount: '100.00', monthlyTransactions: '0' });
  assert.equal(zero.forward.totalFees.minorUnits, 0n);
});

test('invalid, missing, excessive, incompatible, and non-finite inputs fail safely', () => {
  for (const input of [
    { amount: '' }, { amount: '-1' }, { amount: '0.49' }, { amount: 'NaN' }, { amount: '1000000.00' },
    { classification: 'not-real' }, { monthlyTransactions: '1.5' }, { monthlyTransactions: '1000001' },
    { pricingMode: 'custom', customPercentage: '' }, { pricingMode: 'custom', customPercentage: '100' }, { pricingMode: 'custom', customFixed: '-0.01' },
  ]) assert.notEqual(calculateStripeFee({ ...base, ...input }).kind, 'success');
});

test('additional cost produces remaining profit while ordinary result does not', () => {
  assert.equal(success({ additionalCosts: '0', monthlyTransactions: '0' }).forward.profit, undefined);
  assert.equal(success({ additionalCosts: '10', monthlyTransactions: '0' }).forward.profit.minorUnits, 8680n);
});

test('source and metadata records remain truthful and noindex before approval', () => {
  assert.equal(stripeFeeSeo.canonicalRoute, '/tools/business/stripe-fee');
  assert.deepEqual(stripeFeeSeo.robots, { index: false, follow: false });
  assert(stripeFeeSources.length >= 10);
  assert(stripeFeeSources.every(({ verifiedOn }) => verifiedOn === '2026-12-05'));
  const gate = validatePublicationCandidate(stripeFeePublicationCandidate, [...publishedCalculators, ...proposedBusinessCalculators]);
  assert.equal(gate.eligible, false);
  assert(gate.issues.some(({ code }) => code === 'human-review-missing'));
  assert(gate.issues.some(({ code }) => code === 'owner-approval-missing'));
  assert.equal(stripeFeePublicationCandidate.calculator.route, null);
  assert.equal(stripeFeePublicationCandidate.calculator.published, false);
});

test('Stripe page structured data is semantic and contains no fabricated review claims', () => {
  const schemas = [
    buildCalculatorWebPageData({ name: stripeFeeSeo.title, description: stripeFeeSeo.description, canonicalRoute: stripeFeeSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Stripe Fee Calculator', description: stripeFeeSeo.description, canonicalRoute: stripeFeeSeo.canonicalRoute }),
    buildFaqData(stripeFeePublicationCandidate.educationalContent.faqs),
  ];
  for (const schema of schemas) assert.deepEqual(validateStructuredData(schema), []);
  assert.equal(JSON.stringify(schemas).includes('aggregateRating'), false);
  assert.equal(JSON.stringify(schemas).includes('reviewCount'), false);
});


test('Australia dated rates switch exactly at effective boundaries', () => {
  const domestic = { market: 'AU', classification: 'domestic-card' };
  const international = { market: 'AU', classification: 'international-card' };
  for (const [date, expected] of [['2026-09-30', 200n], ['2026-10-01', 195n], ['2026-10-02', 195n]]) {
    assert.equal(success(domestic, date).forward.totalFees.minorUnits, expected);
  }
  for (const [date, expected] of [['2027-03-31', 380n], ['2027-04-01', 310n], ['2027-04-02', 310n]]) {
    assert.equal(success(international, date).forward.totalFees.minorUnits, expected);
  }
  assert.notEqual(calculateStripeFee({ ...base, ...international }, '2027-02-30').kind, 'success');
});

test('India INR scope rejects unsupported foreign presentment and conversion', () => {
  const input = { ...base, market: 'IN', classification: 'international-visa-mastercard' };
  assert.notEqual(calculateStripeFee({ ...input, classification: 'international-foreign-currency-presentment' }).kind, 'success');
  assert.notEqual(calculateStripeFee({ ...input, currencyConversion: true }).kind, 'success');
  assert.equal(success({ ...input, classification: 'domestic-visa-mastercard', amount: '1999.99' }).forward.totalFees.minorUnits, 4000n);
  assert.equal(success({ ...input, classification: 'domestic-visa-mastercard', amount: '5000' }).forward.totalFees.minorUnits, 11800n);
});

test('custom rates use exact decimal addition and reject malformed or negative components', () => {
  const custom = { pricingMode: 'custom', customFixed: '0', customPercentage: '0.1', customExtraPercentage: '0.2', amount: '100' };
  assert.equal(success(custom).forward.totalFees.minorUnits, 30n);
  assert.equal(success({ ...custom, customExtraPercentage: '' }).forward.totalFees.minorUnits, 10n);
  for (const fields of [{ customPercentage: '-1', customExtraPercentage: '2' }, { customExtraPercentage: '-0.1' }, { customPercentage: '1e1' }, { customPercentage: '0x1' }, { customExtraPercentage: '0.0000001' }]) {
    assert.notEqual(calculateStripeFee({ ...base, ...custom, ...fields }).kind, 'success');
  }
});
