'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  BreakdownChart, BreakdownTable, CalculatorActions, CalculatorCard,
  CalculatorInput, CalculatorMode, CalculatorPageLayout, CalculatorSelect, CurrencyInput,
  PercentageInput, ResultActions, ResultCard, ResultMetric, ValidationMessage,
  type CalculatorResultState,
} from '../../components/calculators/index.ts';
import { formatMoneyForDisplay } from '../../lib/calculators/index.ts';
import { calculatePayPalFee, paypalPresetFor, paypalPresets, type PayPalCalculationInput, type PayPalMarket, initialPayPalInput } from './paypalFeeCalculator.ts';
import { paypalFeeCanonicalUrl } from './publication.ts';
import { PayPalFeeContent, paypalFeeToc } from './PayPalFeeContent.tsx';
import styles from './PayPalFeeCalculator.module.css';

const initial = initialPayPalInput;

export function PayPalFeeCalculator({relatedGuides}: {relatedGuides?: React.ReactNode} = {}) {
  const [input, setInput] = useState(initial);
  const [result, setResult] = useState<ReturnType<typeof calculatePayPalFee> | null>(null);
  const preset = paypalPresetFor(input.market);
  const update = <K extends keyof PayPalCalculationInput>(key: K, value: PayPalCalculationInput[K]) => { setInput((current) => ({ ...current, [key]: value })); setResult(null); };
  const errors = useMemo(() => new Map(result && result.kind !== 'success' ? result.issues.filter((issue) => issue.field).map((issue) => [issue.field as string, issue.message]) : []), [result]);
  const calculate = (event: FormEvent) => { event.preventDefault(); setResult(calculatePayPalFee(input)); };
  const reset = () => { setInput(initial); setResult(null); };
  const changeMarket = (market: PayPalMarket) => {
    const next = paypalPresetFor(market);
    setInput((current) => ({ ...current, market, classification: next.classifications[0].value, pricingMode: 'standard', customPercentage: '0', customFixed: '0', customExtraPercentage: '0', amount: '100.00', additionalCosts: '0' }));
    setResult(null);
  };
  const value = result?.kind === 'success' ? result.value : null;
  const primary = value ? (value.mode === 'reverse' && 'requiredGross' in value.result ? value.result.requiredGross : value.forward.netProceeds) : null;
  const state: CalculatorResultState = !result ? 'idle' : result.kind !== 'success' ? 'error' : result.status === 'warning' ? 'warning' : 'ready';

  const calculator = <CalculatorCard title="PayPal fee inputs" description="Choose the PayPal account country first. Standard presets use the public commercial fee schedules.">
    <form className={styles.form} onSubmit={calculate} noValidate>
      <CalculatorMode legend="Calculation mode" name="paypal-direction" value={input.mode} onChange={(v) => { setInput(current => ({ ...current, mode: v, additionalCosts: v === 'reverse' ? '0' : current.additionalCosts })); setResult(null); }} options={[
        { value: 'forward', label: 'Calculate fees', description: 'Gross charge to net proceeds' },
        { value: 'reverse', label: 'Required charge', description: 'Desired net to gross charge' },
      ]} />
      <CalculatorMode legend="Pricing source" name="paypal-pricing" value={input.pricingMode} onChange={(v) => update('pricingMode', v)} options={[
        { value: 'standard', label: 'Verified standard rate', description: 'Public PayPal pricing' },
        { value: 'custom', label: 'Custom pricing', description: 'Your user-supplied agreement' },
      ]} />
      <div className={styles.fieldGrid}>
        <CalculatorSelect id="paypal-market" label="PayPal account country" value={input.market} onChange={changeMarket} options={paypalPresets.map(({ market, name }) => ({ value: market, label: name }))} helperText="This is the recipient’s PayPal account country, not the sender country." />
        <CalculatorSelect id="paypal-classification" label="Payment classification" value={input.classification} onChange={(v) => update('classification', v)} options={preset.classifications} />
        <CurrencyInput id="paypal-amount" label={input.mode === 'forward' ? 'Gross transaction amount' : 'Desired net amount'} currency={preset.currency} value={input.amount} onChange={(v) => update('amount', v)} min={0} step="any" required error={errors.get('amount')} />
        <CalculatorInput id="paypal-monthly" label="Identical transactions per month" kind="integer" value={input.monthlyTransactions} onChange={(v) => update('monthlyTransactions', v)} min={0} max={1000000} step={1} helperText="Uses the rounded per-transaction result." error={errors.get('monthlyTransactions')} />
        <CurrencyInput id="paypal-costs" disabled={input.mode === 'reverse'} label="Optional additional cost per transaction" currency={preset.currency} value={input.additionalCosts} onChange={(v) => update('additionalCosts', v)} min={0} step="any" helperText="Optional costs are deducted only in forward mode; this is not necessarily total profit." error={errors.get('additionalCosts')} />
      </div>
      {input.pricingMode === 'custom' && <div className={styles.fieldGrid}>
        <PercentageInput id="paypal-custom-rate" label="Custom percentage rate" value={input.customPercentage} onChange={(v) => update('customPercentage', v)} min={0} max={99.999999} step="any" required />
        <CurrencyInput id="paypal-custom-fixed" label="Custom fixed fee" currency={preset.currency} value={input.customFixed} onChange={(v) => update('customFixed', v)} min={0} step="any" required />
        <PercentageInput id="paypal-custom-extra" label="Optional extra percentage" value={input.customExtraPercentage} onChange={(v) => update('customExtraPercentage', v)} min={0} max={99.999999} step="any" />
      </div>}
      <p className={styles.notice}>Receipt estimate before taxes on fees, currency conversion, withdrawals and other charges. {input.market === 'IN' ? 'India: international USD receipts only; INR bank settlement is excluded.' : input.market === 'GB' ? 'UK: standard plan only; special EEA agreements and optional volume tiers are excluded.' : 'Choose the actual payment classification; special account pricing is excluded.'}</p>
      {result && result.kind !== 'success' && <ValidationMessage title="Unable to calculate"><ul>{result.issues.map((issue) => <li key={`${issue.code}-${issue.field ?? 'general'}`}>{issue.message}</li>)}</ul></ValidationMessage>}
      <CalculatorActions calculateLabel={input.mode === 'forward' ? 'Calculate PayPal fees' : 'Calculate required charge'} onReset={reset} />
    </form>
  </CalculatorCard>;

  const resultCard = <ResultCard title={input.mode === 'forward' ? 'Estimated receipt before other charges' : 'Estimated required charge'} state={state} message={value ? `${value.pricingMode === 'standard' ? 'Verified public' : 'User-supplied custom'} ${value.currency} pricing.` : undefined}>
    {value && primary && <div className={styles.resultStack}>
      <ResultMetric label={input.mode === 'forward' ? 'Net after modeled fees' : 'Required gross charge'} value={formatMoneyForDisplay(primary)} primary tone={primary.minorUnits < 0n ? 'negative' : 'positive'} />
      <ResultMetric label="Gross transaction amount" value={formatMoneyForDisplay(value.forward.transactionAmount)} />
      <ResultMetric label="Total modeled transaction fees" value={formatMoneyForDisplay(value.forward.totalFees)} />
      <ResultMetric label="Effective fee percentage" value={value.effectiveRate} />
      {value.forward.profit && <ResultMetric label="Remaining after entered costs" value={formatMoneyForDisplay(value.forward.profit)} />}
      {value.forward.netProceeds.minorUnits < 0n && <p className={styles.notice}>Modeled fees exceed the gross receipt. This is an arithmetic estimate, not confirmation that PayPal accepts such a transaction.</p>}
      <p className={styles.method}>Rule {value.ruleVersion}{value.verificationDate ? ` · verified ${value.verificationDate}` : ' · user-supplied'}</p>
    </div>}
  </ResultCard>;

  const breakdown = value ? <BreakdownChart title="Per-transaction reconciliation" description="A text-equivalent table appears below." data={[
    ...value.forward.components.map((component) => ({ id: component.id, label: component.label, value: Number(component.amount.minorUnits), formattedValue: formatMoneyForDisplay(component.amount), tone: 'warning' as const })),
    { id: 'net', label: 'Net proceeds', value: Number(value.forward.netProceeds.minorUnits), formattedValue: formatMoneyForDisplay(value.forward.netProceeds), tone: value.forward.netProceeds.minorUnits >= 0n ? 'positive' as const : 'negative' as const },
  ]} /> : undefined;

  const comparison = value ? <>
    <p className={styles.method}>Projections assume identical transactions and unchanged rates. They do not incorporate future pricing changes.</p>
    <BreakdownTable caption="PayPal fee component and projection breakdown" columns={[{ key: 'metric', label: 'Metric' }, { key: 'transaction', label: 'Per transaction', numeric: true }, { key: 'monthly', label: 'Monthly', numeric: true }, { key: 'annual', label: 'Annual', numeric: true }]} rows={[
      ...value.rateSummary.map((rate, index) => ({ id: `rate-${index}`, cells: { metric: `${rate.label} (${rate.rate}%)`, transaction: 'Applied to gross' } })),
      ...value.forward.components.map((component) => ({ id: component.id, cells: { metric: component.label, transaction: formatMoneyForDisplay(component.amount) } })),
      { id: 'gross', cells: { metric: 'Gross volume', transaction: formatMoneyForDisplay(value.forward.transactionAmount), monthly: value.monthly ? formatMoneyForDisplay(value.monthly.gross) : '—', annual: value.annual ? formatMoneyForDisplay(value.annual.gross) : '—' } },
      { id: 'fees', cells: { metric: 'Processing fees', transaction: formatMoneyForDisplay(value.forward.totalFees), monthly: value.monthly ? formatMoneyForDisplay(value.monthly.fees) : '—', annual: value.annual ? formatMoneyForDisplay(value.annual.fees) : '—' } },
      { id: 'net', cells: { metric: 'Net proceeds', transaction: formatMoneyForDisplay(value.forward.netProceeds), monthly: value.monthly ? formatMoneyForDisplay(value.monthly.net) : '—', annual: value.annual ? formatMoneyForDisplay(value.annual.net) : '—' } },
    ]} />
  </> : undefined;

  const actions = value && primary ? <ResultActions canonicalUrl={paypalFeeCanonicalUrl} shareTitle="PayPal Goods & Services Fee Calculator | GyaanBucks" copyText={`PayPal fee estimate\nMarket: ${value.marketName}\nClassification: ${value.classification}\nGross: ${formatMoneyForDisplay(value.forward.transactionAmount)}\nFees: ${formatMoneyForDisplay(value.forward.totalFees)}\nNet: ${formatMoneyForDisplay(value.forward.netProceeds)}\nExcludes taxes on fees, FX, withdrawals and other charges.\nPricing: ${value.pricingMode === 'standard' ? `${value.ruleVersion}, verified ${value.verificationDate}` : 'user-supplied custom pricing'}`} csvFilename="paypal-fee-estimate.csv" csvRows={[
    ['Field', 'Value'], ['Market', value.marketName], ['Currency', value.currency], ['Payment classification', value.classification], ['Rule version', value.ruleVersion], ['Verified', value.verificationDate ?? 'User supplied'],
    ['Gross amount', formatMoneyForDisplay(value.forward.transactionAmount)], ...value.forward.components.map((c) => [c.label, formatMoneyForDisplay(c.amount)]), ['Total fees', formatMoneyForDisplay(value.forward.totalFees)], ['Net amount', formatMoneyForDisplay(value.forward.netProceeds)], ['Effective fee percentage', value.effectiveRate], ['Scope', 'Before taxes on fees, FX, withdrawals and other charges'],
    ...(value.monthly ? [['Monthly gross', formatMoneyForDisplay(value.monthly.gross)], ['Monthly fees', formatMoneyForDisplay(value.monthly.fees)], ['Monthly net', formatMoneyForDisplay(value.monthly.net)]] : []),
    ...(value.annual ? [['Annual gross', formatMoneyForDisplay(value.annual.gross)], ['Annual fees', formatMoneyForDisplay(value.annual.fees)], ['Annual net', formatMoneyForDisplay(value.annual.net)]] : []),
  ]} /> : undefined;

  return <div data-testid="paypal-fee-calculator"><CalculatorPageLayout relatedGuides={relatedGuides} title="PayPal Goods & Services Fee Calculator" description="Estimate commercial receipt fees and the gross charge needed for a target receipt, using supported public or custom pricing." breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'All calculators', path: '/tools' }, { name: 'PayPal Goods & Services Fee Calculator', path: '/tools/business/paypal-goods-services-fee' }]} schemaId="paypal-fee-preview-breadcrumb" calculator={calculator} result={resultCard} breakdown={breakdown} resultActions={actions} comparison={comparison} tableOfContents={paypalFeeToc} educationalContent={<PayPalFeeContent />} reviewedLabel="Local preview draft · awaiting human editorial review and owner publication approval" adPlacements={{ afterPrimary: 'calculator-after-results', contentInline: 'content-inline' }} /></div>;
}
