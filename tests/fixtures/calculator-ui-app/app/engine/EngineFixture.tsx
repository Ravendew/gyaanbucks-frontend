'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  BreakdownChart,
  BreakdownTable,
  CalculatorActions,
  CalculatorCard,
  CalculatorCheckbox,
  CalculatorMode,
  CalculatorPageLayout,
  CurrencyInput,
  CurrencySelect,
  PercentageInput,
  ResultActions,
  ResultCard,
  ResultMetric,
  ValidationMessage,
  type CalculatorCurrency,
  type CalculatorResultState,
} from '../../../../../src/components/calculators';
import {
  calculateFees,
  calculateGrossForDesiredNet,
  collectValidationIssues,
  formatMoneyForDisplay,
  invalidCalculation,
  parseMoney,
  percentage,
  validateNumericInput,
  type CalculationResult,
  type FeeCalculationValue,
  type FeeRule,
  type Money,
  type ReverseFeeValue,
} from '../../../../../src/lib/calculators/index.ts';
import styles from '../fixture.module.css';

type Mode = 'forward' | 'reverse';
type EngineResult = CalculationResult<FeeCalculationValue | ReverseFeeValue>;

const initialValues = {
  amount: '1000.00',
  rate: '2.9',
  fixed: '0.30',
  currency: 'USD' as CalculatorCurrency,
  mode: 'forward' as Mode,
  capped: false,
};

function feeRule(
  currency: CalculatorCurrency,
  rate: string,
  fixed: Money,
  capped: boolean,
): FeeRule {
  return {
    id: 'isolated-synthetic-fee',
    version: 'fixture-v1',
    currency,
    components: [
      {
        id: 'synthetic-percentage',
        label: 'Synthetic percentage fee',
        kind: 'percentage',
        rate: percentage(rate),
        base: 'transaction',
        ...(capped ? { maximum: parseMoney('10', currency) } : {}),
      },
      {
        id: 'synthetic-fixed',
        label: 'Synthetic fixed fee',
        kind: 'fixed',
        amount: fixed,
      },
    ],
  };
}

function forwardValue(result: EngineResult): FeeCalculationValue | null {
  if (result.kind !== 'success') return null;
  return 'forward' in result.value ? result.value.forward : result.value;
}

export default function EngineFixture() {
  const [amount, setAmount] = useState(initialValues.amount);
  const [rate, setRate] = useState(initialValues.rate);
  const [fixed, setFixed] = useState(initialValues.fixed);
  const [currency, setCurrency] = useState<CalculatorCurrency>(initialValues.currency);
  const [mode, setMode] = useState<Mode>(initialValues.mode);
  const [capped, setCapped] = useState(initialValues.capped);
  const [result, setResult] = useState<EngineResult | null>(null);

  const errors = useMemo(() => {
    if (!result || result.kind === 'success') return new Map<string, string>();
    return new Map(result.issues.filter((issue) => issue.field).map((issue) => [issue.field as string, issue.message]));
  }, [result]);

  const resetResult = () => setResult(null);

  const calculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amountValidation = validateNumericInput(amount, {
      field: 'amount', required: true, nonNegative: true, maximumScale: 2, maximumLength: 32,
    });
    const rateValidation = validateNumericInput(rate, {
      field: 'rate', required: true, nonNegative: true, maximum: '99.999999', maximumScale: 6,
    });
    const fixedValidation = validateNumericInput(fixed, {
      field: 'fixed', required: true, nonNegative: true, maximumScale: 2,
    });
    const issues = collectValidationIssues([amountValidation, rateValidation, fixedValidation]);
    if (issues.length) {
      setResult(invalidCalculation(issues));
      return;
    }

    try {
      const inputAmount = parseMoney(amount, currency);
      const fixedAmount = parseMoney(fixed, currency);
      const rule = feeRule(currency, rate, fixedAmount, capped);
      setResult(mode === 'forward'
        ? calculateFees({ transactionAmount: inputAmount, rule })
        : calculateGrossForDesiredNet(inputAmount, rule));
    } catch (error) {
      setResult(invalidCalculation([{
        code: 'invalid-number',
        message: error instanceof Error ? error.message : 'Unable to parse the supplied values.',
      }]));
    }
  };

  const reset = () => {
    setAmount(initialValues.amount);
    setRate(initialValues.rate);
    setFixed(initialValues.fixed);
    setCurrency(initialValues.currency);
    setMode(initialValues.mode);
    setCapped(initialValues.capped);
    setResult(null);
  };

  const forward = result ? forwardValue(result) : null;
  const state: CalculatorResultState = !result
    ? 'idle'
    : result.kind !== 'success'
      ? 'error'
      : result.status === 'warning'
        ? 'warning'
        : 'ready';
  const primaryMoney = result?.kind === 'success'
    ? ('requiredGross' in result.value ? result.value.requiredGross : result.value.netProceeds)
    : null;

  const calculator = (
    <CalculatorCard
      title="Synthetic fee-engine inputs"
      description="These rates exist only in this isolated fixture and are not platform pricing."
    >
      <form className={styles.form} onSubmit={calculate} noValidate>
        <CalculatorMode
          legend="Calculation direction"
          name="engine-mode"
          value={mode}
          onChange={(value) => { setMode(value); resetResult(); }}
          options={[
            { value: 'forward', label: 'Calculate fees', description: 'Gross to net' },
            { value: 'reverse', label: 'Required gross', description: 'Desired net to gross' },
          ]}
        />
        <div className={styles.fieldGrid}>
          <CurrencyInput
            id="engine-amount"
            label={mode === 'forward' ? 'Transaction amount' : 'Desired net amount'}
            currency={currency}
            value={amount}
            onChange={(value) => { setAmount(value); resetResult(); }}
            required
            min={0}
            step="any"
            error={errors.get('amount')}
          />
          <PercentageInput
            id="engine-rate"
            label="Synthetic fee rate"
            value={rate}
            onChange={(value) => { setRate(value); resetResult(); }}
            required
            min={0}
            max={99.999999}
            step="any"
            error={errors.get('rate')}
          />
          <CurrencyInput
            id="engine-fixed"
            label="Synthetic fixed fee"
            currency={currency}
            value={fixed}
            onChange={(value) => { setFixed(value); resetResult(); }}
            required
            min={0}
            step="any"
            error={errors.get('fixed')}
          />
          <CurrencySelect
            id="engine-currency"
            label="Currency precision"
            value={currency}
            onChange={(value) => { setCurrency(value); resetResult(); }}
            helperText="Formatting and minor-unit precision only; no currency conversion occurs."
          />
        </div>
        <CalculatorCheckbox
          id="engine-capped"
          label="Use a synthetic capped rule to demonstrate unsupported reverse models"
          checked={capped}
          onChange={(value) => { setCapped(value); resetResult(); }}
        />
        {result && result.kind !== 'success' && (
          <ValidationMessage title={result.kind === 'unsupported-calculation' ? 'Unsupported calculation model' : 'Check the calculation inputs'}>
            <ul>{result.issues.map((issue) => <li key={`${issue.code}-${issue.field ?? 'general'}`}>{issue.message}</li>)}</ul>
          </ValidationMessage>
        )}
        <CalculatorActions calculateLabel={mode === 'forward' ? 'Calculate synthetic fees' : 'Calculate required gross'} onReset={reset} />
      </form>
    </CalculatorCard>
  );

  const resultCard = (
    <ResultCard
      title={mode === 'forward' ? 'Synthetic fee result' : 'Synthetic reverse result'}
      state={state}
      message={result?.kind === 'success' ? `Deterministic ${currency} minor-unit calculation.` : undefined}
    >
      {result?.kind === 'success' && primaryMoney && forward && (
        <>
          <ResultMetric
            label={mode === 'forward' ? 'Net proceeds' : 'Required gross'}
            value={formatMoneyForDisplay(primaryMoney)}
            primary
            tone={primaryMoney.minorUnits < 0n ? 'negative' : 'positive'}
          />
          <ResultMetric label="Total fees" value={formatMoneyForDisplay(forward.totalFees)} />
          <ResultMetric label="Forward net" value={formatMoneyForDisplay(forward.netProceeds)} />
        </>
      )}
    </ResultCard>
  );

  const chart = forward ? (
    <BreakdownChart
      title="Synthetic fee reconciliation"
      data={[
        ...forward.components.map((component) => ({
          id: component.id,
          label: component.label,
          value: Number(component.amount.minorUnits),
          formattedValue: formatMoneyForDisplay(component.amount),
          tone: 'warning' as const,
        })),
        {
          id: 'net', label: 'Net proceeds', value: Number(forward.netProceeds.minorUnits),
          formattedValue: formatMoneyForDisplay(forward.netProceeds), tone: forward.netProceeds.minorUnits < 0n ? 'negative' as const : 'positive' as const,
        },
      ]}
    />
  ) : undefined;

  const table = forward ? (
    <BreakdownTable
      caption="Synthetic component breakdown"
      columns={[{ key: 'component', label: 'Component' }, { key: 'amount', label: 'Amount', numeric: true }]}
      rows={forward.components.map((component) => ({
        id: component.id,
        cells: { component: component.label, amount: formatMoneyForDisplay(component.amount) },
      }))}
    />
  ) : undefined;

  const actions = result?.kind === 'success' && primaryMoney && forward ? (
    <ResultActions
      copyText={`${mode === 'forward' ? 'Synthetic net' : 'Synthetic required gross'}: ${formatMoneyForDisplay(primaryMoney)}`}
      canonicalUrl="https://gyaanbucks.com/tools"
      shareTitle="GyaanBucks calculators"
      csvFilename="isolated-synthetic-fee-result.csv"
      csvRows={[
        ['Metric', 'Value'],
        [mode === 'forward' ? 'Net proceeds' : 'Required gross', formatMoneyForDisplay(primaryMoney)],
        ['Total fees', formatMoneyForDisplay(forward.totalFees)],
        ...forward.components.map((component) => [component.label, formatMoneyForDisplay(component.amount)]),
      ]}
    />
  ) : undefined;

  return (
    <div data-testid="phase4-2-engine-fixture">
      <CalculatorPageLayout
        title="Deterministic calculation-engine fixture"
        description="An isolated forward and reverse fee-engine demonstration using synthetic tester-supplied rates. It is not a public calculator or verified platform rule."
        breadcrumbs={[
          { name: 'Fixture home', path: '/' },
          { name: 'Calculation engine fixture', path: '/engine' },
        ]}
        schemaId="engine-fixture-breadcrumb-schema"
        calculator={calculator}
        result={resultCard}
        breakdown={chart}
        resultActions={actions}
        comparison={table}
        adPlacements={{ afterPrimary: 'calculator-after-results' }}
      />
    </div>
  );
}
