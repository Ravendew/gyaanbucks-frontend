import {
  addMoney,
  divideAndRound,
  divideMoneyByDecimal,
  moneyFromMinorUnits,
  multiplyMoneyByDecimal,
  normalizeDecimal,
  percentageToRate,
  powerOfTen,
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
  RoundingMode,
} from './types.ts';

export function percentageOf(
  part: bigint,
  total: bigint,
  outputScale = 4,
): FixedDecimal | null {
  if (total === 0n) return null;
  return normalizeDecimal({
    coefficient: divideAndRound(part * 100n * powerOfTen(outputScale), total, 'half-away-from-zero'),
    scale: outputScale,
  });
}

export function ratioOf(
  numerator: bigint,
  denominator: bigint,
  outputScale = 6,
): FixedDecimal | null {
  if (denominator === 0n) return null;
  return normalizeDecimal({
    coefficient: divideAndRound(numerator * powerOfTen(outputScale), denominator, 'half-away-from-zero'),
    scale: outputScale,
  });
}

export function moneyPerCount(
  amount: Money,
  count: bigint,
  rounding: RoundingMode = 'half-away-from-zero',
): Money | null {
  if (count === 0n) return null;
  return moneyFromMinorUnits(amount.currency, divideAndRound(amount.minorUnits, count, rounding));
}

export function multiplyMoneyByInteger(amount: Money, multiplier: bigint): Money {
  return moneyFromMinorUnits(amount.currency, amount.minorUnits * multiplier);
}

export type ProfitabilityValue = {
  grossRevenue: Money;
  totalCosts: Money;
  profit: Money;
  profitMarginPercent: FixedDecimal | null;
};

export function calculateProfitability(
  grossRevenue: Money,
  costs: readonly Money[],
  options: { completeCostModel?: boolean } = {},
): CalculationResult<ProfitabilityValue> {
  try {
    const totalCosts = costs.length
      ? addMoney(...costs)
      : moneyFromMinorUnits(grossRevenue.currency, 0n);
    const profit = subtractMoney(grossRevenue, totalCosts);
    const margin = percentageOf(profit.minorUnits, grossRevenue.minorUnits);
    const value = { grossRevenue, totalCosts, profit, profitMarginPercent: margin };
    return successfulCalculation({
      status: options.completeCostModel ? (profit.minorUnits < 0n ? 'warning' : 'success') : 'estimate',
      value,
      primary: moneyMetric('profit', options.completeCostModel ? 'Net profit' : 'Profit from supplied costs', profit),
      secondary: [
        moneyMetric('gross-revenue', 'Gross revenue', grossRevenue),
        moneyMetric('total-costs', 'Total supplied costs', totalCosts),
        ...(margin ? [{ id: 'profit-margin', label: 'Profit margin', value: margin, unit: 'percent' as const }] : []),
      ],
      breakdown: costs.map((cost, index) => ({ ...moneyMetric(`cost-${index + 1}`, `Cost ${index + 1}`, cost), operation: 'subtracted-cost' })),
      methodologyId: options.completeCostModel ? 'profitability:net-profit' : 'profitability:supplied-costs',
      assumptions: [],
      warnings: options.completeCostModel ? [] : ['This result includes only the supplied costs and is not presented as definitive net profit.'],
      precision: { ...defaultFinancialPrecision, currencyScale: grossRevenue.scale },
    });
  } catch (error) {
    return invalidCalculation([{ code: 'currency-mismatch', message: error instanceof Error ? error.message : 'Costs must use one currency.' }]);
  }
}

export type MarginMarkupValue = {
  profit: Money;
  marginPercent: FixedDecimal | null;
  markupPercent: FixedDecimal | null;
};

export function calculateMarginAndMarkup(
  cost: Money,
  sellingPrice: Money,
): CalculationResult<MarginMarkupValue> {
  try {
    const profit = subtractMoney(sellingPrice, cost);
    const marginPercent = percentageOf(profit.minorUnits, sellingPrice.minorUnits);
    const markupPercent = percentageOf(profit.minorUnits, cost.minorUnits);
    return successfulCalculation({
      status: profit.minorUnits < 0n ? 'warning' : 'success',
      value: { profit, marginPercent, markupPercent },
      primary: moneyMetric('profit', 'Profit', profit),
      secondary: [
        ...(marginPercent ? [{ id: 'margin', label: 'Profit margin', value: marginPercent, unit: 'percent' as const }] : []),
        ...(markupPercent ? [{ id: 'markup', label: 'Markup', value: markupPercent, unit: 'percent' as const }] : []),
      ],
      breakdown: [],
      methodologyId: 'profitability:margin-and-markup',
      assumptions: [],
      warnings: [
        ...(sellingPrice.minorUnits === 0n ? ['Margin is undefined when selling price is zero.'] : []),
        ...(cost.minorUnits === 0n ? ['Markup is undefined when cost is zero.'] : []),
      ],
      precision: { ...defaultFinancialPrecision, currencyScale: cost.scale },
    });
  } catch (error) {
    return invalidCalculation([{ code: 'currency-mismatch', message: error instanceof Error ? error.message : 'Amounts must use one currency.' }]);
  }
}

export function sellingPriceForTargetMargin(
  cost: Money,
  targetMargin: Percentage,
): CalculationResult<Money> {
  const rate = percentageToRate(targetMargin).value;
  const denominator: FixedDecimal = {
    coefficient: powerOfTen(rate.scale) - rate.coefficient,
    scale: rate.scale,
  };
  if (denominator.coefficient <= 0n) {
    return invalidCalculation([{ code: 'out-of-range', message: 'Target margin must be below 100%.', field: 'targetMargin' }]);
  }
  const price = divideMoneyByDecimal(cost, denominator, 'half-away-from-zero');
  return successfulCalculation({
    status: 'success',
    value: price,
    primary: moneyMetric('selling-price', 'Required selling price', price),
    secondary: [moneyMetric('cost', 'Cost', cost)],
    breakdown: [],
    methodologyId: 'profitability:target-margin-price',
    assumptions: [],
    warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: cost.scale },
  });
}

export function breakEvenUnits(fixedCosts: Money, contributionPerUnit: Money): CalculationResult<bigint> {
  if (fixedCosts.currency !== contributionPerUnit.currency) {
    return invalidCalculation([{ code: 'currency-mismatch', message: 'Fixed costs and contribution must use one currency.' }]);
  }
  if (contributionPerUnit.minorUnits <= 0n) {
    return undefinedCalculation('Break-even units are undefined when unit contribution is zero or negative.', 'contributionPerUnit');
  }
  const units = divideAndRound(fixedCosts.minorUnits, contributionPerUnit.minorUnits, 'away-from-zero');
  return successfulCalculation({
    status: 'estimate',
    value: units,
    primary: { id: 'break-even-units', label: 'Break-even units', value: units, unit: 'count' },
    secondary: [],
    breakdown: [],
    methodologyId: 'profitability:break-even-units',
    assumptions: ['Units are rounded up to the next whole unit.'],
    warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: fixedCosts.scale },
  });
}

export function breakEvenRevenue(
  fixedCosts: Money,
  contributionMargin: Percentage,
): CalculationResult<Money> {
  const rate = percentageToRate(contributionMargin).value;
  if (rate.coefficient <= 0n) {
    return undefinedCalculation('Break-even revenue is undefined when contribution margin is zero or negative.', 'contributionMargin');
  }
  const revenue = divideMoneyByDecimal(fixedCosts, rate, 'half-away-from-zero');
  return successfulCalculation({
    status: 'estimate', value: revenue,
    primary: moneyMetric('break-even-revenue', 'Break-even revenue', revenue),
    secondary: [], breakdown: [], methodologyId: 'profitability:break-even-revenue',
    assumptions: [], warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: fixedCosts.scale },
  });
}

export function returnOnAdSpend(revenue: Money, adSpend: Money): CalculationResult<FixedDecimal> {
  if (revenue.currency !== adSpend.currency) {
    return invalidCalculation([{ code: 'currency-mismatch', message: 'Revenue and ad spend must use one currency.' }]);
  }
  const roas = ratioOf(revenue.minorUnits, adSpend.minorUnits);
  if (!roas) return undefinedCalculation('ROAS is undefined when advertising spend is zero.', 'adSpend');
  return successfulCalculation({
    status: 'estimate', value: roas,
    primary: { id: 'roas', label: 'Return on advertising spend', value: roas, unit: 'ratio' },
    secondary: [], breakdown: [], methodologyId: 'advertising:roas',
    assumptions: [], warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: revenue.scale },
  });
}

export function breakEvenRoas(contributionMargin: Percentage): CalculationResult<FixedDecimal> {
  const rate = percentageToRate(contributionMargin).value;
  if (rate.coefficient <= 0n) {
    return undefinedCalculation('Break-even ROAS is undefined when contribution margin is zero or negative.', 'contributionMargin');
  }
  const roas: FixedDecimal = normalizeDecimal({
    coefficient: divideAndRound(powerOfTen(rate.scale + 6), rate.coefficient, 'half-away-from-zero'),
    scale: 6,
  });
  return successfulCalculation({
    status: 'estimate', value: roas,
    primary: { id: 'break-even-roas', label: 'Break-even ROAS', value: roas, unit: 'ratio' },
    secondary: [], breakdown: [], methodologyId: 'advertising:break-even-roas',
    assumptions: [], warnings: [], precision: defaultFinancialPrecision,
  });
}

function averageMoneyMetric(
  amount: Money,
  count: bigint,
  id: string,
  label: string,
  methodologyId: string,
): CalculationResult<Money> {
  if (count <= 0n) return undefinedCalculation(`${label} is undefined when the count is zero or negative.`);
  const value = moneyPerCount(amount, count);
  if (!value) return undefinedCalculation(`${label} is undefined.`);
  return successfulCalculation({
    status: 'success', value,
    primary: moneyMetric(id, label, value), secondary: [], breakdown: [], methodologyId,
    assumptions: [], warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: amount.scale },
  });
}

export function customerAcquisitionCost(spend: Money, newCustomers: bigint): CalculationResult<Money> {
  return averageMoneyMetric(spend, newCustomers, 'cac', 'Customer acquisition cost', 'business:cac');
}

export function averageOrderValue(revenue: Money, orders: bigint): CalculationResult<Money> {
  return averageMoneyMetric(revenue, orders, 'aov', 'Average order value', 'business:aov');
}

export function conversionRate(conversions: bigint, visitors: bigint): CalculationResult<FixedDecimal> {
  const value = percentageOf(conversions, visitors);
  if (!value) return undefinedCalculation('Conversion rate is undefined when visitors are zero.', 'visitors');
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'conversion-rate', label: 'Conversion rate', value, unit: 'percent' },
    secondary: [], breakdown: [], methodologyId: 'business:conversion-rate',
    assumptions: [], warnings: conversions > visitors ? ['Conversions exceed the supplied visitor count.'] : [],
    precision: defaultFinancialPrecision,
  });
}

export function monthlyRecurringRevenue(accounts: readonly Money[]): CalculationResult<Money> {
  if (!accounts.length) return invalidCalculation([{ code: 'required', message: 'At least one recurring revenue amount is required.' }]);
  try {
    const value = addMoney(...accounts);
    return successfulCalculation({
      status: 'estimate', value,
      primary: moneyMetric('mrr', 'Monthly recurring revenue', value), secondary: [], breakdown: [],
      methodologyId: 'saas:mrr-sum', assumptions: [], warnings: [],
      precision: { ...defaultFinancialPrecision, currencyScale: value.scale },
    });
  } catch (error) {
    return invalidCalculation([{ code: 'currency-mismatch', message: error instanceof Error ? error.message : 'MRR amounts must share a currency.' }]);
  }
}

export function annualRecurringRevenueFromMrr(mrr: Money): CalculationResult<Money> {
  const value = multiplyMoneyByInteger(mrr, 12n);
  return successfulCalculation({
    status: 'estimate', value,
    primary: moneyMetric('arr', 'Annual recurring revenue', value), secondary: [], breakdown: [],
    methodologyId: 'saas:arr-annualized-mrr',
    assumptions: ['ARR is annualized current MRR (MRR × 12), not a future-growth forecast.'],
    warnings: [], precision: { ...defaultFinancialPrecision, currencyScale: mrr.scale },
  });
}

export function customerChurnRate(lostCustomers: bigint, startingCustomers: bigint): CalculationResult<FixedDecimal> {
  const value = percentageOf(lostCustomers, startingCustomers);
  if (!value) return undefinedCalculation('Customer-count churn is undefined when starting customers are zero.', 'startingCustomers');
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'customer-churn', label: 'Customer-count churn', value, unit: 'percent' },
    secondary: [], breakdown: [], methodologyId: 'saas:customer-count-churn',
    assumptions: [], warnings: [], precision: defaultFinancialPrecision,
  });
}

export function grossRevenueChurnRate(lostMrr: Money, startingMrr: Money): CalculationResult<FixedDecimal> {
  if (lostMrr.currency !== startingMrr.currency) {
    return invalidCalculation([{ code: 'currency-mismatch', message: 'Lost and starting MRR must share a currency.' }]);
  }
  const value = percentageOf(lostMrr.minorUnits, startingMrr.minorUnits);
  if (!value) return undefinedCalculation('Gross revenue churn is undefined when starting MRR is zero.', 'startingMrr');
  return successfulCalculation({
    status: 'estimate', value,
    primary: { id: 'gross-revenue-churn', label: 'Gross revenue churn', value, unit: 'percent' },
    secondary: [], breakdown: [], methodologyId: 'saas:gross-revenue-churn',
    assumptions: [], warnings: [], precision: { ...defaultFinancialPrecision, currencyScale: lostMrr.scale },
  });
}

export type LifetimeValueModel = 'simple-lifetime-revenue' | 'gross-margin-adjusted';

export function customerLifetimeValue(
  averageRevenuePerCustomer: Money,
  customerLifetimeMonths: FixedDecimal,
  model: LifetimeValueModel,
  grossMargin?: Percentage,
): CalculationResult<Money> {
  let value = multiplyMoneyByDecimal(averageRevenuePerCustomer, customerLifetimeMonths);
  if (model === 'gross-margin-adjusted') {
    if (!grossMargin) return invalidCalculation([{ code: 'required', message: 'Gross margin is required for the adjusted LTV model.', field: 'grossMargin' }]);
    value = multiplyMoneyByDecimal(value, percentageToRate(grossMargin).value);
  }
  return successfulCalculation({
    status: 'estimate', value,
    primary: moneyMetric('ltv', 'Customer lifetime value', value), secondary: [], breakdown: [],
    methodologyId: `saas:ltv:${model}`,
    assumptions: ['Customer lifetime is user-supplied and is not forecast automatically.'],
    warnings: [], precision: { ...defaultFinancialPrecision, currencyScale: value.scale },
  });
}

export function emailMarketingRoi(revenue: Money, cost: Money): CalculationResult<FixedDecimal> {
  if (revenue.currency !== cost.currency) {
    return invalidCalculation([{ code: 'currency-mismatch', message: 'Revenue and email cost must share a currency.' }]);
  }
  const profit = subtractMoney(revenue, cost);
  const value = percentageOf(profit.minorUnits, cost.minorUnits);
  if (!value) return undefinedCalculation('Email marketing ROI is undefined when cost is zero.', 'cost');
  return successfulCalculation({
    status: profit.minorUnits < 0n ? 'warning' : 'estimate', value,
    primary: { id: 'email-roi', label: 'Email marketing ROI', value, unit: 'percent' },
    secondary: [moneyMetric('email-profit', 'Revenue less email cost', profit)], breakdown: [],
    methodologyId: 'marketing:email-roi', assumptions: [], warnings: [],
    precision: { ...defaultFinancialPrecision, currencyScale: revenue.scale },
  });
}
