import {
  addMoney,
  divideAndRound,
  moneyFromMinorUnits,
  multiplyMoneyByDecimal,
  percentageToRate,
  subtractMoney,
} from './numeric.ts';
import {
  defaultFinancialPrecision,
  invalidCalculation,
  moneyMetric,
  successfulCalculation,
  undefinedCalculation,
} from './results.ts';
import {
  calculateProfitability,
  moneyPerCount,
  percentageOf,
} from './businessMetrics.ts';
import type { ProfitabilityValue } from './businessMetrics.ts';
import type {
  CalculationResult,
  FixedDecimal,
  Money,
  Percentage,
} from './types.ts';

function simpleMoneyResult(
  value: Money,
  id: string,
  label: string,
  methodologyId: string,
  assumptions: readonly string[] = [],
): CalculationResult<Money> {
  return successfulCalculation({
    status: 'estimate', value,
    primary: moneyMetric(id, label, value), secondary: [], breakdown: [], methodologyId,
    assumptions, warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: value.scale },
  });
}

export function requiredFreelanceHourlyRate(
  annualTargetIncome: Money,
  annualBusinessExpenses: Money,
  billableHours: bigint,
): CalculationResult<Money> {
  if (annualTargetIncome.currency !== annualBusinessExpenses.currency) {
    return invalidCalculation([{ code: 'currency-mismatch', message: 'Income and expenses must use one currency.' }]);
  }
  if (billableHours <= 0n) return undefinedCalculation('Hourly rate is undefined when billable hours are zero or negative.', 'billableHours');
  const rate = moneyPerCount(addMoney(annualTargetIncome, annualBusinessExpenses), billableHours, 'away-from-zero');
  if (!rate) return undefinedCalculation('Hourly rate could not be calculated.');
  return simpleMoneyResult(
    rate,
    'required-hourly-rate',
    'Required hourly rate',
    'freelancer:target-income-hourly-rate',
    ['The result covers the supplied target income and business expenses; it is not personal take-home pay.'],
  );
}

export function utilizationRate(billableHours: bigint, availableHours: bigint): CalculationResult<FixedDecimal> {
  const value = percentageOf(billableHours, availableHours);
  if (!value) return undefinedCalculation('Utilization is undefined when available hours are zero.', 'availableHours');
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'utilization', label: 'Billable utilization', value, unit: 'percent' },
    secondary: [], breakdown: [], methodologyId: 'freelancer:billable-utilization',
    assumptions: [],
    warnings: billableHours > availableHours ? ['Billable hours exceed the supplied available hours.'] : [],
    precision: defaultFinancialPrecision,
  });
}

export function projectPrice(
  hourlyRate: Money,
  estimatedHours: FixedDecimal,
  contingency?: Percentage,
): CalculationResult<Money> {
  let value = multiplyMoneyByDecimal(hourlyRate, estimatedHours);
  if (contingency) {
    const contingencyAmount = multiplyMoneyByDecimal(value, percentageToRate(contingency).value);
    value = addMoney(value, contingencyAmount);
  }
  return simpleMoneyResult(value, 'project-price', 'Project price', 'freelancer:hourly-project-price');
}

export function retainerPrice(
  hourlyRate: Money,
  includedHours: FixedDecimal,
  overheadAllocation?: Money,
): CalculationResult<Money> {
  try {
    const labor = multiplyMoneyByDecimal(hourlyRate, includedHours);
    const value = overheadAllocation ? addMoney(labor, overheadAllocation) : labor;
    return simpleMoneyResult(value, 'retainer-price', 'Retainer price', 'agency:retainer-price');
  } catch (error) {
    return invalidCalculation([{ code: 'currency-mismatch', message: error instanceof Error ? error.message : 'Overhead must use the rate currency.' }]);
  }
}

export function vacationSavings(targetIncome: Money, unpaidVacationWeeks: FixedDecimal): CalculationResult<Money> {
  const annualWeeks = { coefficient: 52n, scale: 0 };
  const weekly = moneyFromMinorUnits(
    targetIncome.currency,
    divideAndRound(targetIncome.minorUnits, 52n, 'half-away-from-zero'),
  );
  const value = multiplyMoneyByDecimal(weekly, unpaidVacationWeeks);
  return simpleMoneyResult(
    value,
    'vacation-savings',
    'Vacation savings target',
    'freelancer:unpaid-vacation-savings',
    [`Annual target is spread evenly across ${annualWeeks.coefficient.toString()} weeks.`],
  );
}

export function scopeCreepCost(hourlyRate: Money, extraHours: FixedDecimal): CalculationResult<Money> {
  return simpleMoneyResult(
    multiplyMoneyByDecimal(hourlyRate, extraHours),
    'scope-creep-cost',
    'Scope creep cost',
    'freelancer:scope-creep-hours',
  );
}

export function userSuppliedTaxReserve(income: Money, reserveRate: Percentage): CalculationResult<Money> {
  const value = multiplyMoneyByDecimal(income, percentageToRate(reserveRate).value);
  return simpleMoneyResult(
    value,
    'tax-reserve',
    'User-supplied tax reserve',
    'freelancer:user-supplied-reserve',
    ['This is a user-defined savings reserve, not a statutory tax calculation or tax liability.'],
  );
}

export function creatorRevenueFromRpm(
  views: bigint,
  userProvidedRpm: Money,
): CalculationResult<Money> {
  if (views < 0n) return invalidCalculation([{ code: 'non-negative-required', message: 'Views cannot be negative.', field: 'views' }]);
  const value = moneyFromMinorUnits(
    userProvidedRpm.currency,
    divideAndRound(userProvidedRpm.minorUnits * views, 1000n, 'half-away-from-zero'),
  );
  return simpleMoneyResult(
    value,
    'creator-revenue',
    'Estimated creator revenue',
    'creator:user-supplied-rpm',
    ['RPM is supplied by the user and is not a GyaanBucks benchmark or platform payout rule.'],
  );
}

export function sponsorshipPriceFromCpm(
  relevantImpressions: bigint,
  userProvidedCpm: Money,
): CalculationResult<Money> {
  if (relevantImpressions < 0n) return invalidCalculation([{ code: 'non-negative-required', message: 'Impressions cannot be negative.' }]);
  const value = moneyFromMinorUnits(
    userProvidedCpm.currency,
    divideAndRound(userProvidedCpm.minorUnits * relevantImpressions, 1000n, 'half-away-from-zero'),
  );
  return simpleMoneyResult(
    value, 'sponsorship-price', 'User-assumption sponsorship estimate', 'creator:user-supplied-cpm',
    ['The CPM and relevant impressions are user-supplied; no market benchmark is implied.'],
  );
}

export type EngagementBase = 'followers' | 'reach' | 'impressions';

export function engagementRate(
  engagements: bigint,
  baseCount: bigint,
  base: EngagementBase,
): CalculationResult<FixedDecimal> {
  const value = percentageOf(engagements, baseCount);
  if (!value) return undefinedCalculation(`Engagement rate by ${base} is undefined when ${base} is zero.`, base);
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'engagement-rate', label: `Engagement rate by ${base}`, value, unit: 'percent' },
    secondary: [], breakdown: [], methodologyId: `creator:engagement-by-${base}`,
    assumptions: [], warnings: [], precision: defaultFinancialPrecision,
  });
}

export function affiliateCommission(
  referredRevenue: Money,
  userProvidedCommissionRate: Percentage,
): CalculationResult<Money> {
  const value = multiplyMoneyByDecimal(referredRevenue, percentageToRate(userProvidedCommissionRate).value);
  return simpleMoneyResult(
    value, 'affiliate-commission', 'Affiliate commission', 'creator:user-supplied-affiliate-rate',
    ['The commission rate is supplied by the user.'],
  );
}

export function conversionFunnel(
  startingAudience: bigint,
  stageRates: readonly Percentage[],
): CalculationResult<bigint> {
  if (startingAudience < 0n) return invalidCalculation([{ code: 'non-negative-required', message: 'Starting audience cannot be negative.' }]);
  let remaining = startingAudience;
  for (const stageRate of stageRates) {
    const rate = percentageToRate(stageRate).value;
    remaining = divideAndRound(remaining * rate.coefficient, 10n ** BigInt(rate.scale), 'half-away-from-zero');
  }
  return successfulCalculation({
    status: 'estimate', value: remaining,
    primary: { id: 'funnel-result', label: 'Estimated final conversions', value: remaining, unit: 'count' },
    secondary: [], breakdown: [], methodologyId: 'creator:user-supplied-conversion-funnel',
    assumptions: ['Each stage rate is applied sequentially.'], warnings: [], precision: defaultFinancialPrecision,
  });
}

export function paidSubscriberRevenue(
  subscribers: bigint,
  pricePerSubscriber: Money,
): CalculationResult<Money> {
  if (subscribers < 0n) return invalidCalculation([{ code: 'non-negative-required', message: 'Subscribers cannot be negative.' }]);
  return simpleMoneyResult(
    moneyFromMinorUnits(pricePerSubscriber.currency, pricePerSubscriber.minorUnits * subscribers),
    'subscriber-revenue', 'Gross paid-subscriber revenue', 'creator:subscriber-count-times-price',
  );
}

export function courseLaunchRevenue(
  purchases: bigint,
  coursePrice: Money,
  refunds: readonly Money[] = [],
): CalculationResult<Money> {
  try {
    const gross = moneyFromMinorUnits(coursePrice.currency, coursePrice.minorUnits * purchases);
    const refundTotal = refunds.length ? addMoney(...refunds) : moneyFromMinorUnits(coursePrice.currency, 0n);
    const value = subtractMoney(gross, refundTotal);
    return simpleMoneyResult(value, 'course-revenue', 'Course revenue after supplied refunds', 'creator:course-launch-revenue');
  } catch (error) {
    return invalidCalculation([{ code: 'currency-mismatch', message: error instanceof Error ? error.message : 'Refunds must use the course currency.' }]);
  }
}

export function creatorProfit(
  grossCreatorRevenue: Money,
  suppliedExpenses: readonly Money[],
  completeCostModel = false,
): CalculationResult<ProfitabilityValue> {
  return calculateProfitability(grossCreatorRevenue, suppliedExpenses, { completeCostModel });
}
