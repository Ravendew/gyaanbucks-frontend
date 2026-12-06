import {
  addDecimals,
  divideAndRound,
  multiplyDecimals,
  multiplyMoneyByDecimal,
  normalizeDecimal,
  percentageToRate,
  powerOfTen,
  subtractDecimals,
  subtractMoney,
} from './numeric.ts';
import {
  defaultFinancialPrecision,
  invalidCalculation,
  moneyMetric,
  successfulCalculation,
  undefinedCalculation,
} from './results.ts';
import type {
  CalculationResult,
  FixedDecimal,
  Money,
  Percentage,
} from './types.ts';

export function averageDailyDemand(totalDemand: FixedDecimal, days: bigint): CalculationResult<FixedDecimal> {
  if (days <= 0n) return undefinedCalculation('Average daily demand is undefined when days are zero or negative.', 'days');
  const value = normalizeDecimal({
    coefficient: divideAndRound(totalDemand.coefficient * powerOfTen(6), days, 'half-away-from-zero'),
    scale: totalDemand.scale + 6,
  });
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'average-daily-demand', label: 'Average daily demand', value, unit: 'count' },
    secondary: [], breakdown: [], methodologyId: 'inventory:historical-average-daily-demand',
    assumptions: ['This is a historical arithmetic average, not a demand forecast.'], warnings: [],
    precision: defaultFinancialPrecision,
  });
}

export function leadTimeDemand(
  dailyDemand: FixedDecimal,
  leadTimeDays: FixedDecimal,
): FixedDecimal {
  return multiplyDecimals(dailyDemand, leadTimeDays);
}

export function reorderPoint(
  dailyDemand: FixedDecimal,
  leadTimeDays: FixedDecimal,
  userProvidedSafetyStock: FixedDecimal,
): CalculationResult<bigint> {
  if (dailyDemand.coefficient < 0n || leadTimeDays.coefficient < 0n || userProvidedSafetyStock.coefficient < 0n) {
    return invalidCalculation([{ code: 'non-negative-required', message: 'Demand, lead time and safety stock must be non-negative.' }]);
  }
  const raw = addDecimals(leadTimeDemand(dailyDemand, leadTimeDays), userProvidedSafetyStock);
  const units = divideAndRound(raw.coefficient, powerOfTen(raw.scale), 'away-from-zero');
  return successfulCalculation({
    status: 'estimate', value: units,
    primary: { id: 'reorder-point', label: 'Reorder point', value: units, unit: 'count' },
    secondary: [], breakdown: [], methodologyId: 'inventory:lead-time-demand-plus-user-buffer',
    assumptions: ['Safety stock is supplied directly by the user; no statistical safety-stock model is implied.', 'Fractional units are rounded up.'],
    warnings: [], precision: defaultFinancialPrecision,
  });
}

export function simplifiedSafetyStock(
  maximumDailyDemand: FixedDecimal,
  maximumLeadTimeDays: FixedDecimal,
  averageDaily: FixedDecimal,
  averageLeadTimeDays: FixedDecimal,
): CalculationResult<FixedDecimal> {
  const maximumUse = multiplyDecimals(maximumDailyDemand, maximumLeadTimeDays);
  const averageUse = multiplyDecimals(averageDaily, averageLeadTimeDays);
  const value = subtractDecimals(maximumUse, averageUse);
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'simplified-safety-stock', label: 'Simplified safety stock', value, unit: 'count' },
    secondary: [], breakdown: [], methodologyId: 'inventory:simplified-max-minus-average',
    assumptions: ['This is a simplified max-versus-average buffer, not a statistical service-level model.'],
    warnings: value.coefficient < 0n ? ['Supplied averages exceed supplied maximums.'] : [],
    precision: defaultFinancialPrecision,
  });
}

export function inventoryCoverageDays(
  inventoryUnits: FixedDecimal,
  dailyDemand: FixedDecimal,
): CalculationResult<FixedDecimal> {
  if (dailyDemand.coefficient <= 0n) return undefinedCalculation('Inventory coverage is undefined when daily demand is zero or negative.', 'dailyDemand');
  const value = normalizeDecimal({
    coefficient: divideAndRound(
      inventoryUnits.coefficient * powerOfTen(dailyDemand.scale + 4),
      dailyDemand.coefficient * powerOfTen(inventoryUnits.scale),
      'half-away-from-zero',
    ),
    scale: 4,
  });
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'inventory-coverage', label: 'Inventory coverage', value, unit: 'duration' },
    secondary: [], breakdown: [], methodologyId: 'inventory:coverage-days',
    assumptions: ['Daily demand remains constant for this simple coverage estimate.'], warnings: [],
    precision: defaultFinancialPrecision,
  });
}

export function repeatMoney(amount: Money, occurrences: bigint): CalculationResult<Money> {
  if (occurrences < 0n) return invalidCalculation([{ code: 'non-negative-required', message: 'Occurrences cannot be negative.' }]);
  const value = { ...amount, minorUnits: amount.minorUnits * occurrences };
  return successfulCalculation({
    status: 'estimate', value,
    primary: moneyMetric('repeated-total', 'Repeated total', value), secondary: [], breakdown: [],
    methodologyId: 'projection:explicit-repetition',
    assumptions: ['The supplied per-occurrence amount is multiplied by the explicit occurrence count.'], warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: amount.scale },
  });
}

export function annualizeMonthly(amount: Money): CalculationResult<Money> {
  const result = repeatMoney(amount, 12n);
  if (result.kind !== 'success') return result;
  return {
    ...result,
    primary: moneyMetric('annualized-total', 'Annualized current monthly total', result.value),
    methodologyId: 'projection:annualized-current-month-times-12',
    assumptions: ['This is simple annualization of the current monthly value, not a growth forecast.'],
  };
}

export type ProjectionPoint = {
  period: number;
  amount: Money;
};

export function compoundMoneyProjection(
  startingAmount: Money,
  periodGrowth: Percentage,
  periods: number,
): CalculationResult<readonly ProjectionPoint[]> {
  if (!Number.isInteger(periods) || periods < 0 || periods > 600) {
    return invalidCalculation([{ code: 'out-of-range', message: 'Projection periods must be an integer from 0 to 600.', field: 'periods' }]);
  }
  const growthRate = percentageToRate(periodGrowth).value;
  const multiplier = addDecimals({ coefficient: 1n, scale: 0 }, growthRate);
  if (multiplier.coefficient < 0n) {
    return invalidCalculation([{ code: 'out-of-range', message: 'Growth cannot reduce a value below zero in one period.', field: 'periodGrowth' }]);
  }
  const points: ProjectionPoint[] = [{ period: 0, amount: startingAmount }];
  let current = startingAmount;
  for (let period = 1; period <= periods; period += 1) {
    current = multiplyMoneyByDecimal(current, multiplier);
    points.push({ period, amount: current });
  }
  return successfulCalculation({
    status: 'estimate', value: points,
    primary: moneyMetric('projected-final', 'Projected final amount', current),
    secondary: [moneyMetric('starting-amount', 'Starting amount', startingAmount)],
    breakdown: [], methodologyId: 'projection:period-compounding',
    assumptions: ['The user-supplied growth rate compounds once per explicit period.', 'This projection is not a guaranteed outcome.'],
    warnings: [], precision: { ...defaultFinancialPrecision, currencyScale: startingAmount.scale },
  });
}

export type MoneyScenarioDelta = {
  baseline: Money;
  comparison: Money;
  absoluteDelta: Money;
  percentageDelta: FixedDecimal | null;
};

export function compareMoneyScenarios(
  baseline: Money,
  comparison: Money,
): CalculationResult<MoneyScenarioDelta> {
  try {
    const absoluteDelta = subtractMoney(comparison, baseline);
    const percentageDelta = baseline.minorUnits === 0n
      ? null
      : normalizeDecimal({
          coefficient: divideAndRound(absoluteDelta.minorUnits * 100n * powerOfTen(4), baseline.minorUnits, 'half-away-from-zero'),
          scale: 4,
        });
    const value = { baseline, comparison, absoluteDelta, percentageDelta };
    return successfulCalculation({
      status: 'estimate', value,
      primary: moneyMetric('scenario-delta', 'Scenario difference', absoluteDelta),
      secondary: percentageDelta ? [{ id: 'scenario-percent-delta', label: 'Percentage difference', value: percentageDelta, unit: 'percent' }] : [],
      breakdown: [], methodologyId: 'projection:scenario-delta', assumptions: [],
      warnings: percentageDelta ? [] : ['Percentage difference is undefined when the baseline is zero.'],
      precision: { ...defaultFinancialPrecision, currencyScale: baseline.scale },
    });
  } catch (error) {
    return invalidCalculation([{ code: 'currency-mismatch', message: error instanceof Error ? error.message : 'Scenarios must share a currency.' }]);
  }
}
