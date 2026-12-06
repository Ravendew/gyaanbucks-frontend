'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  AssumptionsPanel,
  BreakdownChart,
  BreakdownTable,
  CalculatorActions,
  CalculatorCard,
  CalculatorCheckbox,
  CalculatorFAQ,
  CalculatorInput,
  CalculatorMode,
  CalculatorPageLayout,
  CalculatorSection,
  CurrencyInput,
  CurrencySelect,
  FormulaPanel,
  JurisdictionSelect,
  PercentageInput,
  RelatedCalculators,
  ResultActions,
  ResultCard,
  ResultMetric,
  TableOfContents,
  ValidationMessage,
  type CalculatorCurrency,
  type CalculatorJurisdiction,
  type CalculatorResultState,
} from '../../../../src/components/calculators';
import {
  formatCalculatorCurrency,
  parseCalculatorNumber,
} from '../../../../src/lib/calculatorUi';
import styles from './fixture.module.css';

type Period = 'monthly' | 'annual';

type FixtureResult = {
  gross: number;
  operatingCost: number;
  net: number;
  margin: number;
};

const initialValues = {
  revenue: '12500.50',
  costRate: '18.5',
  transactions: '24',
  currency: 'USD' as CalculatorCurrency,
  jurisdiction: 'GLOBAL' as CalculatorJurisdiction,
  period: 'monthly' as Period,
  comparison: true,
};

export default function FixtureCalculator() {
  const [revenue, setRevenue] = useState(initialValues.revenue);
  const [costRate, setCostRate] = useState(initialValues.costRate);
  const [transactions, setTransactions] = useState(initialValues.transactions);
  const [currency, setCurrency] = useState<CalculatorCurrency>(initialValues.currency);
  const [jurisdiction, setJurisdiction] = useState<CalculatorJurisdiction>(initialValues.jurisdiction);
  const [period, setPeriod] = useState<Period>(initialValues.period);
  const [comparison, setComparison] = useState(initialValues.comparison);
  const [result, setResult] = useState<FixtureResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resultState, setResultState] = useState<CalculatorResultState>('idle');

  const formatted = useMemo(() => result ? {
    gross: formatCalculatorCurrency(result.gross, currency),
    operatingCost: formatCalculatorCurrency(result.operatingCost, currency),
    net: formatCalculatorCurrency(result.net, currency),
    margin: `${result.margin.toFixed(1)}%`,
  } : null, [currency, result]);

  const calculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedRevenue = parseCalculatorNumber(revenue);
    const parsedRate = parseCalculatorNumber(costRate);
    const parsedTransactions = parseCalculatorNumber(transactions);
    const nextErrors: Record<string, string> = {};

    if (parsedRevenue.state !== 'valid' || parsedRevenue.value <= 0) {
      nextErrors.revenue = 'Enter revenue greater than zero.';
    }
    if (parsedRate.state !== 'valid' || parsedRate.value < 0 || parsedRate.value > 100) {
      nextErrors.costRate = 'Enter a percentage from 0 to 100.';
    }
    if (
      parsedTransactions.state !== 'valid' ||
      parsedTransactions.value < 1 ||
      !Number.isInteger(parsedTransactions.value)
    ) {
      nextErrors.transactions = 'Enter a whole number of at least 1.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || parsedRevenue.state !== 'valid' || parsedRate.state !== 'valid') {
      setResult(null);
      setResultState('error');
      return;
    }

    const operatingCost = parsedRevenue.value * (parsedRate.value / 100);
    const net = parsedRevenue.value - operatingCost;
    setResult({
      gross: parsedRevenue.value,
      operatingCost,
      net,
      margin: parsedRevenue.value === 0 ? 0 : (net / parsedRevenue.value) * 100,
    });
    setResultState(net < 0 ? 'warning' : 'ready');
  };

  const reset = () => {
    setRevenue(initialValues.revenue);
    setCostRate(initialValues.costRate);
    setTransactions(initialValues.transactions);
    setCurrency(initialValues.currency);
    setJurisdiction(initialValues.jurisdiction);
    setPeriod(initialValues.period);
    setComparison(initialValues.comparison);
    setErrors({});
    setResult(null);
    setResultState('idle');
  };

  const calculator = (
    <CalculatorCard
      title="Synthetic business inputs"
      description="Test-only values demonstrate reusable controls; they are not platform fees or tax rules."
    >
      <form className={styles.form} onSubmit={calculate} noValidate>
        <CalculatorMode
          legend="Reporting period"
          name="fixture-period"
          value={period}
          onChange={(value) => { setPeriod(value); setResultState('idle'); setResult(null); }}
          options={[
            { value: 'monthly', label: 'Monthly' },
            { value: 'annual', label: 'Annual' },
          ]}
        />
        <div className={styles.fieldGrid}>
          <CurrencyInput
            id="fixture-revenue"
            label={`${period === 'monthly' ? 'Monthly' : 'Annual'} gross revenue`}
            currency={currency}
            value={revenue}
            onChange={(value) => { setRevenue(value); setResultState('idle'); setResult(null); }}
            placeholder="0.00"
            min={0}
            step="any"
            required
            error={errors.revenue}
            helperText="Synthetic amount used only inside this isolated fixture."
          />
          <PercentageInput
            id="fixture-cost-rate"
            label="Illustrative operating-cost rate"
            value={costRate}
            onChange={(value) => { setCostRate(value); setResultState('idle'); setResult(null); }}
            min={0}
            max={100}
            step="any"
            required
            error={errors.costRate}
          />
          <CalculatorInput
            id="fixture-transactions"
            label="Transaction count"
            kind="integer"
            value={transactions}
            onChange={(value) => { setTransactions(value); setResultState('idle'); setResult(null); }}
            min={1}
            step={1}
            required
            error={errors.transactions}
          />
          <CurrencySelect
            id="fixture-currency"
            label="Display currency"
            value={currency}
            onChange={setCurrency}
            helperText="Changes formatting only; no foreign exchange conversion occurs."
          />
          <JurisdictionSelect
            id="fixture-jurisdiction"
            label="Jurisdiction context"
            value={jurisdiction}
            onChange={setJurisdiction}
            jurisdictions={['GLOBAL', 'US', 'GB', 'CA', 'AU', 'EU', 'IN']}
            helperText="Separate from currency; no rules are attached in this fixture."
          />
        </div>
        <CalculatorCheckbox
          id="fixture-comparison"
          label="Show a synthetic 10% comparison scenario"
          checked={comparison}
          onChange={setComparison}
        />
        {resultState === 'error' && (
          <ValidationMessage title="Check the highlighted fields">
            Values were not converted to zero. Correct the inputs and calculate again.
          </ValidationMessage>
        )}
        <CalculatorActions calculateLabel="Calculate synthetic result" onReset={reset} />
      </form>
    </CalculatorCard>
  );

  const resultPanel = (
    <ResultCard state={resultState} message={result ? `${period === 'monthly' ? 'Monthly' : 'Annual'} estimate for ${jurisdiction}.` : undefined}>
      {result && formatted && (
        <>
          <ResultMetric label="Net amount" value={formatted.net} primary tone={result.net >= 0 ? 'positive' : 'negative'} />
          <ResultMetric label="Gross revenue" value={formatted.gross} />
          <ResultMetric label="Operating costs" value={formatted.operatingCost} />
          <ResultMetric label="Net margin" value={formatted.margin} />
          <ResultMetric label="Transactions" value={transactions} />
        </>
      )}
    </ResultCard>
  );

  const chart = result && formatted ? (
    <BreakdownChart
      title="Revenue breakdown"
      description="Visible labels provide the chart's text equivalent."
      data={[
        { id: 'costs', label: 'Operating costs', value: result.operatingCost, formattedValue: formatted.operatingCost, tone: 'warning' },
        { id: 'net', label: 'Net amount', value: result.net, formattedValue: formatted.net, tone: result.net >= 0 ? 'positive' : 'negative' },
      ]}
    />
  ) : undefined;

  const actions = result && formatted ? (
    <ResultActions
      copyText={`Synthetic net result: ${formatted.net}`}
      canonicalUrl="https://gyaanbucks.com/tools"
      shareTitle="GyaanBucks calculators"
      csvFilename="synthetic-component-fixture.csv"
      csvRows={[
        ['Metric', 'Value'],
        ['Gross revenue', formatted.gross],
        ['Operating costs', formatted.operatingCost],
        ['Net amount', formatted.net],
        ['Formula injection test', '=not-executed'],
      ]}
    />
  ) : undefined;

  const comparisonTable = result && formatted && comparison ? (
    <BreakdownTable
      caption="Synthetic scenario comparison"
      columns={[
        { key: 'scenario', label: 'Scenario' },
        { key: 'gross', label: 'Gross', numeric: true },
        { key: 'net', label: 'Net', numeric: true },
      ]}
      rows={[
        { id: 'current', cells: { scenario: 'Current inputs', gross: formatted.gross, net: formatted.net } },
        {
          id: 'growth',
          cells: {
            scenario: 'User-enabled 10% illustration',
            gross: formatCalculatorCurrency(result.gross * 1.1, currency),
            net: formatCalculatorCurrency(result.net * 1.1, currency),
          },
        },
      ]}
    />
  ) : undefined;

  return (
    <div data-testid="phase4-1-fixture">
      <CalculatorPageLayout
        title="Universal calculator component fixture"
        description="An isolated, non-production demonstration of the reusable calculator UI architecture. No real platform, fee or tax data is represented."
        breadcrumbs={[
          { name: 'Fixture home', path: '/' },
          { name: 'Calculator UI fixture', path: '/' },
        ]}
        schemaId="fixture-breadcrumb-schema"
        calculator={calculator}
        result={resultPanel}
        breakdown={chart}
        resultActions={actions}
        comparison={comparisonTable}
        adPlacements={{
          afterPrimary: 'calculator-after-results',
          afterBreakdown: 'content-inline',
          contentInline: 'content-inline',
          sidebar: 'editorial-sidebar',
        }}
        tableOfContents={<TableOfContents links={[{ id: 'fixture-methodology', label: 'Methodology' }, { id: 'fixture-faq', label: 'FAQ' }]} />}
        educationalContent={(
          <>
            <CalculatorSection id="fixture-methodology" title="Fixture methodology">
              <p>This synthetic example multiplies a user-entered gross amount by a user-entered percentage. It demonstrates UI composition, not a publishable calculator rule.</p>
              <FormulaPanel>net = gross − (gross × user-entered rate ÷ 100)</FormulaPanel>
              <AssumptionsPanel items={[
                'No exchange-rate conversion is performed.',
                'Currency and jurisdiction are independent selections.',
                'No official platform fee, tax rate or source is represented.',
              ]} />
            </CalculatorSection>
            <div id="fixture-faq">
              <CalculatorFAQ items={[
                { question: 'Is this a public calculator?', answer: <p>No. It is an isolated component test fixture outside the production App Router.</p> },
                { question: 'Are these official rates?', answer: <p>No. Every amount and percentage is synthetic or entered by the tester.</p> },
              ]} />
            </div>
          </>
        )}
        relatedCalculators={<RelatedCalculators links={[
          { title: 'Published calculator directory', href: '/tools', description: 'Existing public calculators remain unchanged.' },
        ]} />}
      />
    </div>
  );
}
