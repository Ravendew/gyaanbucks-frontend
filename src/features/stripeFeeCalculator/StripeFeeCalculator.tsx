'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  BreakdownChart, BreakdownTable, CalculatorActions, CalculatorCard, CalculatorCheckbox,
  CalculatorInput, CalculatorMode, CalculatorPageLayout, CalculatorSelect, CurrencyInput,
  PercentageInput, ResultActions, ResultCard, ResultMetric, ValidationMessage,
  type CalculatorResultState,
} from '../../components/calculators/index.ts';
import { formatMoneyForDisplay } from '../../lib/calculators/index.ts';
import { calculateStripeFee, stripePresetFor, stripePresets, type StripeCalculationInput, type StripeMarket } from './stripeFeeCalculator.ts';
import { stripeFeeCanonicalUrl } from './publication.ts';
import { StripeFeeContent, stripeFeeToc } from './StripeFeeContent.tsx';
import styles from './StripeFeeCalculator.module.css';

const initial: StripeCalculationInput = {
  mode: 'forward', pricingMode: 'standard', market: 'US', classification: 'domestic-card', amount: '100.00',
  manualEntry: false, internationalCard: false, currencyConversion: false,
  customPercentage: '2.9', customFixed: '0.30', customExtraPercentage: '0', additionalCosts: '0', monthlyTransactions: '100',
};

export function StripeFeeCalculator({relatedGuides}: {relatedGuides?: React.ReactNode} = {}) {
  const [input, setInput] = useState(initial);
  const [result, setResult] = useState<ReturnType<typeof calculateStripeFee> | null>(null);
  const preset = stripePresetFor(input.market);
  const update = <K extends keyof StripeCalculationInput>(key: K, value: StripeCalculationInput[K]) => { setInput((current) => ({ ...current, [key]: value })); setResult(null); };
  const errors = useMemo(() => new Map(result && result.kind !== 'success' ? result.issues.filter((issue) => issue.field).map((issue) => [issue.field as string, issue.message]) : []), [result]);
  const calculate = (event: FormEvent) => { event.preventDefault(); setResult(calculateStripeFee(input)); };
  const reset = () => { setInput(initial); setResult(null); };
  const changeMarket = (market: StripeMarket) => {
    const next = stripePresetFor(market);
    setInput((current) => ({ ...current, market, classification: next.classifications[0].value, manualEntry: false, internationalCard: false, currencyConversion: false }));
    setResult(null);
  };
  const value = result?.kind === 'success' ? result.value : null;
  const primary = value ? (value.mode === 'reverse' && 'requiredGross' in value.result ? value.result.requiredGross : value.forward.netProceeds) : null;
  const state: CalculatorResultState = !result ? 'idle' : result.kind !== 'success' ? 'error' : result.status === 'warning' ? 'warning' : 'ready';

  const calculator = <CalculatorCard title="Stripe fee inputs" description="Choose the Stripe account country first. Standard presets use verified public online-card rates.">
    <form className={styles.form} onSubmit={calculate} noValidate>
      <CalculatorMode legend="Calculation mode" name="stripe-direction" value={input.mode} onChange={(v) => update('mode', v)} options={[
        { value: 'forward', label: 'Calculate fees', description: 'Gross charge to net proceeds' },
        { value: 'reverse', label: 'Required charge', description: 'Desired net to gross charge' },
      ]} />
      <CalculatorMode legend="Pricing source" name="stripe-pricing" value={input.pricingMode} onChange={(v) => update('pricingMode', v)} options={[
        { value: 'standard', label: 'Verified standard rate', description: 'Public Stripe pricing' },
        { value: 'custom', label: 'Custom pricing', description: 'Your user-supplied agreement' },
      ]} />
      <div className={styles.fieldGrid}>
        <CalculatorSelect id="stripe-market" label="Stripe account country" value={input.market} onChange={changeMarket} options={stripePresets.map(({ market, name }) => ({ value: market, label: name }))} helperText="This is the merchant's Stripe account country, not the cardholder country." />
        <CalculatorSelect id="stripe-classification" label="Card classification" value={input.classification} onChange={(v) => update('classification', v)} options={preset.classifications} />
        <CurrencyInput id="stripe-amount" label={input.mode === 'forward' ? 'Gross transaction amount' : 'Desired net amount'} currency={preset.currency} value={input.amount} onChange={(v) => update('amount', v)} min={0} step="any" required error={errors.get('amount')} />
        <CalculatorInput id="stripe-monthly" label="Identical transactions per month" kind="integer" value={input.monthlyTransactions} onChange={(v) => update('monthlyTransactions', v)} min={0} max={1000000} step={1} helperText="Uses the rounded per-transaction result." />
        <CurrencyInput id="stripe-costs" label="Optional additional cost per transaction" currency={preset.currency} value={input.additionalCosts} onChange={(v) => update('additionalCosts', v)} min={0} step="any" helperText="Only results with this field can be interpreted as remaining profit." error={errors.get('additionalCosts')} />
      </div>
      {input.pricingMode === 'custom' && <div className={styles.fieldGrid}>
        <PercentageInput id="stripe-custom-rate" label="Custom percentage rate" value={input.customPercentage} onChange={(v) => update('customPercentage', v)} min={0} max={99.999999} step="any" required />
        <CurrencyInput id="stripe-custom-fixed" label="Custom fixed fee" currency={preset.currency} value={input.customFixed} onChange={(v) => update('customFixed', v)} min={0} step="any" required />
        <PercentageInput id="stripe-custom-extra" label="Optional extra percentage" value={input.customExtraPercentage} onChange={(v) => update('customExtraPercentage', v)} min={0} max={99.999999} step="any" />
      </div>}
      {input.pricingMode === 'standard' && <>
        {preset.supportsInternationalToggle && <CalculatorCheckbox id="stripe-international" label="International card" checked={input.internationalCard} onChange={(v) => update('internationalCard', v)} helperText="Adds the market-specific international-card percentage." />}
        {preset.supportsManualEntry && <CalculatorCheckbox id="stripe-manual" label="Card details entered manually" checked={input.manualEntry} onChange={(v) => update('manualEntry', v)} />}
        {preset.supportsCurrencyConversion && <CalculatorCheckbox id="stripe-conversion" label="Currency conversion is required" checked={input.currencyConversion} onChange={(v) => update('currencyConversion', v)} helperText="Adds a fee component only; it does not convert the entered amount." />}
      </>}
      {input.market === 'IN' && input.pricingMode === 'standard' && <p className={styles.notice}>INR presentment only. Foreign-currency presentment, settlement conversion and capped domestic debit MDR are not included.</p>}
      {input.mode === 'reverse' && input.pricingMode === 'standard' && !preset.reverseSupported && <p className={styles.notice}>Reverse mode is unavailable for India standard pricing because GST on fees is conditional above ₹2,000.</p>}
      {result && result.kind !== 'success' && <ValidationMessage title="Unable to calculate"><ul>{result.issues.map((issue) => <li key={`${issue.code}-${issue.field ?? 'general'}`}>{issue.message}</li>)}</ul></ValidationMessage>}
      <CalculatorActions calculateLabel={input.mode === 'forward' ? 'Calculate Stripe fees' : 'Calculate required charge'} onReset={reset} />
    </form>
  </CalculatorCard>;

  const resultCard = <ResultCard title={input.mode === 'forward' ? 'Estimated net proceeds' : 'Estimated required charge'} state={state} message={value ? `${value.pricingMode === 'standard' ? 'Verified public' : 'User-supplied custom'} ${value.currency} pricing.` : undefined}>
    {value && primary && <div className={styles.resultStack}>
      <ResultMetric label={input.mode === 'forward' ? 'Net amount received' : 'Required gross charge'} value={formatMoneyForDisplay(primary)} primary tone={primary.minorUnits < 0n ? 'negative' : 'positive'} />
      <ResultMetric label="Gross transaction amount" value={formatMoneyForDisplay(value.forward.transactionAmount)} />
      <ResultMetric label="Total processing fees" value={formatMoneyForDisplay(value.forward.totalFees)} />
      <ResultMetric label="Effective fee percentage" value={value.effectiveRate} />
      {value.forward.profit && <ResultMetric label="Remaining after entered costs" value={formatMoneyForDisplay(value.forward.profit)} />}
      <p className={styles.method}>Rule {value.ruleVersion}{value.verificationDate ? ` · verified ${value.verificationDate}` : ' · user-supplied'}</p>
    </div>}
  </ResultCard>;

  const breakdown = value ? <BreakdownChart title="Per-transaction reconciliation" description="A text-equivalent table appears below." data={[
    ...value.forward.components.map((component) => ({ id: component.id, label: component.label, value: Number(component.amount.minorUnits), formattedValue: formatMoneyForDisplay(component.amount), tone: 'warning' as const })),
    { id: 'net', label: 'Net proceeds', value: Number(value.forward.netProceeds.minorUnits), formattedValue: formatMoneyForDisplay(value.forward.netProceeds), tone: value.forward.netProceeds.minorUnits >= 0n ? 'positive' as const : 'negative' as const },
  ]} /> : undefined;

  const comparison = value ? <>
    <p className={styles.method}>Projections assume identical transactions and unchanged rates. They do not incorporate future pricing changes.</p>
    <BreakdownTable caption="Stripe fee component and projection breakdown" columns={[{ key: 'metric', label: 'Metric' }, { key: 'transaction', label: 'Per transaction', numeric: true }, { key: 'monthly', label: 'Monthly', numeric: true }, { key: 'annual', label: 'Annual', numeric: true }]} rows={[
      ...value.rateSummary.map((rate, index) => ({ id: `rate-${index}`, cells: { metric: `${rate.label} (${rate.rate}%)`, transaction: rate.label === 'GST on Stripe fees' ? 'Applied to processing fees' : 'Applied to gross' } })),
      ...value.forward.components.map((component) => ({ id: component.id, cells: { metric: component.label, transaction: formatMoneyForDisplay(component.amount) } })),
      { id: 'gross', cells: { metric: 'Gross volume', transaction: formatMoneyForDisplay(value.forward.transactionAmount), monthly: value.monthly ? formatMoneyForDisplay(value.monthly.gross) : '—', annual: value.annual ? formatMoneyForDisplay(value.annual.gross) : '—' } },
      { id: 'fees', cells: { metric: 'Processing fees', transaction: formatMoneyForDisplay(value.forward.totalFees), monthly: value.monthly ? formatMoneyForDisplay(value.monthly.fees) : '—', annual: value.annual ? formatMoneyForDisplay(value.annual.fees) : '—' } },
      { id: 'net', cells: { metric: 'Net proceeds', transaction: formatMoneyForDisplay(value.forward.netProceeds), monthly: value.monthly ? formatMoneyForDisplay(value.monthly.net) : '—', annual: value.annual ? formatMoneyForDisplay(value.annual.net) : '—' } },
    ]} />
  </> : undefined;

  const actions = value && primary ? <ResultActions canonicalUrl={stripeFeeCanonicalUrl} shareTitle="Stripe Fee Calculator | GyaanBucks" copyText={`Stripe fee estimate\nMarket: ${value.marketName}\nClassification: ${value.classification}\nGross: ${formatMoneyForDisplay(value.forward.transactionAmount)}\nFees: ${formatMoneyForDisplay(value.forward.totalFees)}\nNet: ${formatMoneyForDisplay(value.forward.netProceeds)}\nPricing: ${value.pricingMode === 'standard' ? `${value.ruleVersion}, verified ${value.verificationDate}` : 'user-supplied custom pricing'}`} csvFilename="stripe-fee-estimate.csv" csvRows={[
    ['Field', 'Value'], ['Market', value.marketName], ['Currency', value.currency], ['Card classification', value.classification], ['Rule version', value.ruleVersion], ['Verified', value.verificationDate ?? 'User supplied'],
    ['Gross amount', formatMoneyForDisplay(value.forward.transactionAmount)], ...value.forward.components.map((c) => [c.label, formatMoneyForDisplay(c.amount)]), ['Total fees', formatMoneyForDisplay(value.forward.totalFees)], ['Net amount', formatMoneyForDisplay(value.forward.netProceeds)], ['Effective fee percentage', value.effectiveRate],
    ...(value.monthly ? [['Monthly gross', formatMoneyForDisplay(value.monthly.gross)], ['Monthly fees', formatMoneyForDisplay(value.monthly.fees)], ['Monthly net', formatMoneyForDisplay(value.monthly.net)]] : []),
    ...(value.annual ? [['Annual gross', formatMoneyForDisplay(value.annual.gross)], ['Annual fees', formatMoneyForDisplay(value.annual.fees)], ['Annual net', formatMoneyForDisplay(value.annual.net)]] : []),
  ]} /> : undefined;

  return <div data-testid="stripe-fee-calculator"><CalculatorPageLayout relatedGuides={relatedGuides} title="Stripe Fee Calculator" description="Estimate standard online-card processing fees, net proceeds, or the charge needed for a target amount using supported country-specific or custom rates." breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Business calculators', path: '/categories/business-calculators' }, { name: 'Stripe Fee Calculator', path: '/tools/business/stripe-fee' }]} schemaId="stripe-fee-preview-breadcrumb" calculator={calculator} result={resultCard} breakdown={breakdown} resultActions={actions} comparison={comparison} tableOfContents={stripeFeeToc} educationalContent={<StripeFeeContent />} reviewedLabel="Local preview draft · awaiting human editorial review and owner publication approval" adPlacements={{ afterPrimary: 'calculator-after-results', afterBreakdown: 'calculator-after-results', contentInline: 'content-inline' }} /></div>;
}
