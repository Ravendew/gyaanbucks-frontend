import type { BusinessCurrencyCode } from '../../data/calculatorRegistry.ts';
import {
  addDecimals,
  addMoney,
  assertSameCurrency,
  divideAndRound,
  maxMoney,
  minMoney,
  moneyFromMinorUnits,
  multiplyMoneyByRate,
  percentageToRate,
  powerOfTen,
  subtractMoney,
} from './numeric.ts';
import {
  defaultFinancialPrecision,
  invalidCalculation,
  moneyMetric,
  successfulCalculation,
  unsupportedCalculation,
} from './results.ts';
import type {
  CalculationBreakdownItem,
  CalculationIssue,
  CalculationResult,
  DecimalRate,
  Money,
  Percentage,
  PrecisionPolicy,
  RoundingMode,
} from './types.ts';

type FeeLimits = {
  minimum?: Money;
  maximum?: Money;
};

type FeeComponentBase = {
  id: string;
  label: string;
  rounding?: RoundingMode;
};

export type PercentageFeeComponent = FeeComponentBase & FeeLimits & {
  kind: 'percentage';
  rate: Percentage;
  base: 'transaction' | string;
};

export type FixedFeeComponent = FeeComponentBase & FeeLimits & {
  kind: 'fixed';
  amount: Money;
};

export type TieredFeeComponent = FeeComponentBase & {
  kind: 'tiered';
  base: 'transaction' | string;
  tiers: readonly {
    upTo: Money | null;
    rate?: Percentage;
    fixed?: Money;
  }[];
};

export type ConditionalFeeComponent = FeeComponentBase & {
  kind: 'conditional';
  conditionId: string;
  components: readonly FeeComponent[];
};

export type TaxOnFeesComponent = FeeComponentBase & {
  kind: 'tax-on-fees';
  rate: Percentage;
};

export type FeeComponent =
  | PercentageFeeComponent
  | FixedFeeComponent
  | TieredFeeComponent
  | ConditionalFeeComponent
  | TaxOnFeesComponent;

export type FeeRule = {
  id: string;
  version: string;
  currency: BusinessCurrencyCode;
  components: readonly FeeComponent[];
  precision?: Partial<PrecisionPolicy>;
};

export type FeeCalculationInput = {
  transactionAmount: Money;
  rule: FeeRule;
  feeBases?: Readonly<Record<string, Money>>;
  activeConditions?: readonly string[];
  additionalCosts?: readonly Money[];
};

export type FeeCalculationValue = {
  transactionAmount: Money;
  components: readonly { id: string; label: string; amount: Money }[];
  totalFees: Money;
  netProceeds: Money;
  additionalCosts: Money;
  profit?: Money;
};

function precisionFor(rule: FeeRule): PrecisionPolicy {
  return {
    ...defaultFinancialPrecision,
    ...rule.precision,
  };
}

function applyLimits(amount: Money, limits: FeeLimits): Money {
  let result = amount;
  if (limits.minimum) result = maxMoney(result, limits.minimum);
  if (limits.maximum) result = minMoney(result, limits.maximum);
  return result;
}

function validateRuleCurrencies(rule: FeeRule, transaction: Money): CalculationIssue[] {
  const issues: CalculationIssue[] = [];
  if (rule.currency !== transaction.currency) {
    issues.push({ code: 'currency-mismatch', message: 'The transaction currency does not match the fee rule.', field: 'transactionAmount' });
  }
  const monetaryValues: Money[] = [transaction];
  const collect = (component: FeeComponent) => {
    if (component.kind === 'fixed') monetaryValues.push(component.amount);
    if (component.kind === 'percentage') {
      if (component.minimum) monetaryValues.push(component.minimum);
      if (component.maximum) monetaryValues.push(component.maximum);
      if (component.minimum && component.maximum && component.minimum.minorUnits > component.maximum.minorUnits) {
        issues.push({ code: 'incompatible-fields', message: `Minimum exceeds maximum for fee component ${component.id}.` });
      }
    }
    if (component.kind === 'tiered') {
      for (const tier of component.tiers) {
        if (tier.upTo) monetaryValues.push(tier.upTo);
        if (tier.fixed) monetaryValues.push(tier.fixed);
      }
    }
    if (component.kind === 'conditional') component.components.forEach(collect);
  };
  rule.components.forEach(collect);
  if (monetaryValues.some((amount) => amount.currency !== rule.currency)) {
    issues.push({ code: 'currency-mismatch', message: 'Every monetary rule value must use the rule currency.' });
  }
  return issues;
}

function calculateTiered(
  component: TieredFeeComponent,
  base: Money,
  rounding: RoundingMode,
): Money {
  let previousLimit = 0n;
  let total = moneyFromMinorUnits(base.currency, 0n);
  for (const tier of component.tiers) {
    const tierLimit = tier.upTo?.minorUnits ?? base.minorUnits;
    if (tierLimit < previousLimit) throw new RangeError(`Tier boundaries must increase for ${component.id}.`);
    const segmentEnd = base.minorUnits < tierLimit ? base.minorUnits : tierLimit;
    const segmentUnits = segmentEnd > previousLimit ? segmentEnd - previousLimit : 0n;
    if (segmentUnits > 0n) {
      const segment = moneyFromMinorUnits(base.currency, segmentUnits);
      const rateFee = tier.rate
        ? multiplyMoneyByRate(segment, percentageToRate(tier.rate), component.rounding ?? rounding)
        : moneyFromMinorUnits(base.currency, 0n);
      total = addMoney(total, rateFee, tier.fixed ?? moneyFromMinorUnits(base.currency, 0n));
    }
    previousLimit = tierLimit;
    if (segmentEnd >= base.minorUnits) break;
  }
  return total;
}

export function calculateFees(input: FeeCalculationInput): CalculationResult<FeeCalculationValue> {
  const { transactionAmount, rule } = input;
  const issues = validateRuleCurrencies(rule, transactionAmount);
  if (transactionAmount.minorUnits < 0n) {
    issues.push({ code: 'non-negative-required', message: 'Transaction amount cannot be negative.', field: 'transactionAmount' });
  }
  const bases = input.feeBases ?? {};
  for (const amount of Object.values(bases)) {
    if (amount.currency !== rule.currency) {
      issues.push({ code: 'currency-mismatch', message: 'Every custom fee base must use the rule currency.' });
    }
  }
  if (issues.length) return invalidCalculation(issues);

  const precision = precisionFor(rule);
  const activeConditions = new Set(input.activeConditions ?? []);
  const calculatedComponents: { id: string; label: string; amount: Money }[] = [];

  const calculateComponent = (component: FeeComponent): void => {
    const baseFor = (base: string) => base === 'transaction' ? transactionAmount : bases[base];
    if (component.kind === 'conditional') {
      if (activeConditions.has(component.conditionId)) component.components.forEach(calculateComponent);
      return;
    }

    let amount: Money;
    if (component.kind === 'percentage') {
      const base = baseFor(component.base);
      if (!base) throw new RangeError(`Missing fee base: ${component.base}`);
      amount = applyLimits(
        multiplyMoneyByRate(base, percentageToRate(component.rate), component.rounding ?? precision.componentRounding),
        component,
      );
    } else if (component.kind === 'fixed') {
      amount = applyLimits(component.amount, component);
    } else if (component.kind === 'tiered') {
      const base = baseFor(component.base);
      if (!base) throw new RangeError(`Missing fee base: ${component.base}`);
      amount = calculateTiered(component, base, precision.componentRounding);
    } else {
      const accumulatedFees = calculatedComponents.length
        ? addMoney(...calculatedComponents.map((item) => item.amount))
        : moneyFromMinorUnits(rule.currency, 0n);
      amount = multiplyMoneyByRate(
        accumulatedFees,
        percentageToRate(component.rate),
        component.rounding ?? precision.componentRounding,
      );
    }
    calculatedComponents.push({ id: component.id, label: component.label, amount });
  };

  try {
    rule.components.forEach(calculateComponent);
    const totalFees = calculatedComponents.length
      ? addMoney(...calculatedComponents.map((component) => component.amount))
      : moneyFromMinorUnits(rule.currency, 0n);
    const netProceeds = subtractMoney(transactionAmount, totalFees);
    const additionalCosts = input.additionalCosts?.length
      ? addMoney(...input.additionalCosts)
      : moneyFromMinorUnits(rule.currency, 0n);
    assertSameCurrency([transactionAmount, additionalCosts]);
    const profit = input.additionalCosts ? subtractMoney(netProceeds, additionalCosts) : undefined;
    const value: FeeCalculationValue = {
      transactionAmount,
      components: calculatedComponents,
      totalFees,
      netProceeds,
      additionalCosts,
      profit,
    };
    const breakdown: CalculationBreakdownItem[] = calculatedComponents.map((component) => ({
      ...moneyMetric(component.id, component.label, component.amount),
      operation: 'fee-component',
    }));
    return successfulCalculation({
      status: netProceeds.minorUnits < 0n ? 'warning' : 'estimate',
      value,
      primary: moneyMetric('net-proceeds', 'Net proceeds', netProceeds),
      secondary: [
        moneyMetric('transaction-amount', 'Transaction amount', transactionAmount),
        moneyMetric('total-fees', 'Total fees', totalFees),
      ],
      breakdown,
      methodologyId: `fee-rule:${rule.id}:${rule.version}`,
      assumptions: [],
      warnings: netProceeds.minorUnits < 0n ? ['Fees exceed the transaction amount.'] : [],
      precision,
    });
  } catch (error) {
    return invalidCalculation([{
      code: error instanceof TypeError ? 'currency-mismatch' : 'incompatible-fields',
      message: error instanceof Error ? error.message : 'Invalid fee rule.',
    }]);
  }
}

export type ReverseFeeValue = {
  desiredNet: Money;
  requiredGross: Money;
  forward: FeeCalculationValue;
};

function simpleReverseTerms(rule: FeeRule): { rate: DecimalRate; fixed: Money } | null {
  let rate: DecimalRate = { value: { coefficient: 0n, scale: 0 }, representation: 'decimal-rate' };
  let fixed = moneyFromMinorUnits(rule.currency, 0n);
  for (const component of rule.components) {
    if (component.kind === 'percentage') {
      if (component.base !== 'transaction' || component.minimum || component.maximum) return null;
      rate = { value: addDecimals(rate.value, percentageToRate(component.rate).value), representation: 'decimal-rate' };
    } else if (component.kind === 'fixed') {
      if (component.minimum || component.maximum) return null;
      fixed = addMoney(fixed, component.amount);
    } else {
      return null;
    }
  }
  return { rate, fixed };
}

export function calculateGrossForDesiredNet(
  desiredNet: Money,
  rule: FeeRule,
): CalculationResult<ReverseFeeValue> {
  if (desiredNet.currency !== rule.currency) {
    return invalidCalculation([{ code: 'currency-mismatch', message: 'Desired net currency must match the fee rule.', field: 'desiredNet' }]);
  }
  const issues = validateRuleCurrencies(rule, desiredNet);
  if (issues.length) return invalidCalculation(issues);
  if (desiredNet.minorUnits < 0n) {
    return invalidCalculation([{ code: 'non-negative-required', message: 'Desired net cannot be negative.', field: 'desiredNet' }]);
  }
  const terms = simpleReverseTerms(rule);
  if (!terms) {
    return unsupportedCalculation('Reverse calculation is supported only for uncapped transaction percentage and fixed-fee models.');
  }
  const scaleFactor = powerOfTen(terms.rate.value.scale);
  const remainingRate = scaleFactor - terms.rate.value.coefficient;
  if (terms.rate.value.coefficient < 0n || remainingRate <= 0n) {
    return invalidCalculation([{ code: 'out-of-range', message: 'Combined fee rate must be at least 0% and below 100%.', field: 'feeRate' }]);
  }

  let candidate = divideAndRound(
    (desiredNet.minorUnits + terms.fixed.minorUnits) * scaleFactor,
    remainingRate,
    'away-from-zero',
  );
  if (candidate < 0n) candidate = 0n;
  const maxAdjustments = 1000;
  let forward: CalculationResult<FeeCalculationValue> | null = null;
  for (let adjustment = 0; adjustment <= maxAdjustments; adjustment += 1) {
    forward = calculateFees({ transactionAmount: moneyFromMinorUnits(rule.currency, candidate), rule });
    if (forward.kind !== 'success') return forward;
    if (forward.value.netProceeds.minorUnits >= desiredNet.minorUnits) break;
    candidate += 1n;
  }
  if (!forward || forward.kind !== 'success' || forward.value.netProceeds.minorUnits < desiredNet.minorUnits) {
    return unsupportedCalculation('A verified reverse result was not found within the bounded search.');
  }

  let minimalityConfirmed = candidate === 0n;
  for (let adjustment = 0; adjustment < maxAdjustments && candidate > 0n; adjustment += 1) {
    const previous = calculateFees({ transactionAmount: moneyFromMinorUnits(rule.currency, candidate - 1n), rule });
    if (previous.kind !== 'success') return previous;
    if (previous.value.netProceeds.minorUnits < desiredNet.minorUnits) {
      minimalityConfirmed = true;
      break;
    }
    candidate -= 1n;
    forward = previous;
    minimalityConfirmed = candidate === 0n;
  }
  if (!minimalityConfirmed) {
    return unsupportedCalculation('A minimal reverse result was not verified within the bounded search.');
  }
  if (forward.kind !== 'success') return forward;
  const requiredGross = moneyFromMinorUnits(rule.currency, candidate);
  const value: ReverseFeeValue = { desiredNet, requiredGross, forward: forward.value };
  return successfulCalculation({
    status: 'estimate',
    value,
    primary: moneyMetric('required-gross', 'Required gross amount', requiredGross),
    secondary: [
      moneyMetric('desired-net', 'Desired net', desiredNet),
      moneyMetric('total-fees', 'Total fees', forward.value.totalFees),
    ],
    breakdown: forward.breakdown,
    methodologyId: `reverse-fee:${rule.id}:${rule.version}`,
    assumptions: ['The result is the smallest currency-minor-unit amount that satisfies the desired net under the configured forward rounding policy.'],
    warnings: [],
    precision: precisionFor(rule),
  });
}
