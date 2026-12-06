import {
  AssumptionsPanel,
  CalculatorFAQ,
  CalculatorSection,
  FormulaPanel,
  SourceReferences,
  TableOfContents,
} from '../../components/calculators/index.ts';
import { stripeFeeSources } from './publication.ts';

export const stripeFeeToc = (
  <TableOfContents links={[
    { id: 'how-it-works', label: 'How it works' },
    { id: 'fees-explained', label: 'Fees explained' },
    { id: 'reverse', label: 'Reverse calculation' },
    { id: 'examples', label: 'Worked examples' },
    { id: 'projections', label: 'Monthly projections' },
    { id: 'limitations', label: 'Coverage and limitations' },
  ]} />
);

export function StripeFeeContent() {
  const sources = stripeFeeSources.map((source) => ({
    title: source.title,
    url: source.url,
    jurisdiction: source.market,
    effectiveDate: source.effectiveFrom ?? undefined,
    lastVerifiedDate: source.verifiedOn ?? undefined,
    notes: source.notes.join(' '),
  }));
  return (
    <>
      <CalculatorSection id="how-it-works" title="What this Stripe fee calculator does">
        <p>This calculator estimates standard online card processing fees for Stripe accounts in the United States, United Kingdom, Canada, Australia, and India. Choose the country where the Stripe account is registered—not the customer&apos;s country and not simply the payment currency. The country controls which public pricing table applies.</p>
        <p>Forward mode starts with the amount charged and estimates the processing fees and net proceeds. Reverse mode starts with the amount you want to receive and searches for the smallest charge, in the selected currency&apos;s minor unit, that reaches that target after fees. Custom pricing lets you use rates from your own Stripe agreement without presenting those values as public Stripe rates.</p>
        <p>All calculations run locally in the browser. No Stripe login, API key, payment information, or financial input is sent to GyaanBucks or to Stripe. This is an independent estimator, not a payment gateway and not an official Stripe product.</p>
      </CalculatorSection>

      <CalculatorSection id="fees-explained" title="How Stripe card processing fees work">
        <p>A common processing model combines a percentage of the gross charge with a fixed amount. Some markets add another percentage for an international card, manual entry, or currency conversion. The calculator combines applicable percentage components, rounds the processing fee to the nearest currency minor unit using Stripe&apos;s documented half-up convention, and then includes the fixed component.</p>
        <FormulaPanel>
          <p><strong>Estimated fee</strong> = rounded(gross amount × combined percentage rate) + fixed fee + applicable tax on fees</p>
          <p><strong>Net proceeds</strong> = gross amount − estimated fee</p>
        </FormulaPanel>
        <p>A currency-conversion surcharge is only a fee component. Selecting it does not convert the entered amount into another currency, predict an exchange rate, or estimate a cardholder&apos;s bank charges. Use the currency shown for the selected account-country preset.</p>
        <p>Fixed fees make small transactions carry a higher effective fee percentage. For example, a $0.30 fixed component is 3% of a $10 charge but only 0.3% of a $100 charge. That is why the result includes both the monetary fee and its effective percentage of the gross amount.</p>
      </CalculatorSection>

      <CalculatorSection id="reverse" title="How reverse fee calculation works">
        <p>For simple percentage-plus-fixed models, an algebraic estimate starts with <strong>(desired net + fixed fee) ÷ (1 − percentage rate)</strong>. Currency rounding can make that estimate one minor unit too low or too high. The calculation engine therefore runs the forward fee calculation on the candidate and checks the previous minor-unit amount. The reported charge is the smallest verified amount that meets the requested net.</p>
        <p>Reverse mode is intentionally unavailable for the India standard preset. India&apos;s documented GST on Stripe fees changes when a single card transaction exceeds ₹2,000, creating a conditional tax-on-fee model. The shared reverse engine correctly refuses conditional and tax-on-fee rules instead of presenting an unreliable answer. You may use custom pricing only when you understand and enter the complete applicable rate yourself.</p>
      </CalculatorSection>

      <CalculatorSection id="examples" title="Worked fee examples">
        <h3>US domestic $100 payment</h3>
        <p>At the verified public rate of 2.9% + $0.30, the percentage fee is $2.90 and the fixed fee is $0.30. Estimated total fees are $3.20, leaving $96.80 in net proceeds.</p>
        <h3>US domestic $1,000 payment</h3>
        <p>The percentage component is $29.00 and the fixed fee remains $0.30. Estimated total fees are $29.30, so estimated net proceeds are $970.70.</p>
        <h3>Receive a $100 target</h3>
        <p>Under the same US domestic model, the minimum verified gross charge is $103.30. The forward check produces a $3.30 fee and exactly $100.00 net. A $103.29 charge produces only $99.99 net, confirming minimality.</p>
        <h3>International and custom scenarios</h3>
        <p>International, manual-entry, and conversion selections are included only when the official pricing page documents them for the selected account country. A custom result is labelled user-supplied and carries no claim that Stripe publishes or endorses the entered rate.</p>
      </CalculatorSection>

      <CalculatorSection id="projections" title="Monthly and annual fee projections">
        <p>Enter a monthly transaction count to repeat the already-rounded single-transaction result. One hundred identical US domestic $100 payments therefore produce $10,000 gross volume, $320 estimated fees, and $9,680 net proceeds for the month. The annual view multiplies that monthly result by twelve.</p>
        <p>This method matters because calculating one fee on aggregate volume can remove repeated fixed fees and alter fractional-cent rounding. The projection assumes every payment is identical, all selected conditions apply to every transaction, and rates remain unchanged. It is a planning estimate, not a guaranteed Stripe invoice or a sales forecast.</p>
      </CalculatorSection>

      <CalculatorSection id="limitations" title="Supported markets, classifications, and limitations">
        <p>The automatic presets cover standard public online-card pricing for five account countries. UK card classifications are separated into standard UK, premium UK, EEA, and international cards. Australia separates domestic and international cards. India separates domestic Visa/Mastercard credit cards, international Visa/Mastercard and international American Express, with INR presentment only. Foreign-currency presentment and settlement conversion are excluded: Stripe documents a 4.3% cross-border plan with an additional 2% conversion fee when required, but this calculator does not model those currency flows.</p>
        <p>No automatic European Union preset is included. Stripe pricing and tax treatment must be verified country by country, and an EU-wide rate would incorrectly treat distinct jurisdictions as interchangeable. Other unsupported areas include Stripe Connect platform charges, Billing, Invoicing, Terminal or in-person payments, instant payouts, disputes, refund treatment, alternative payment methods, negotiated enterprise agreements, and cardholder bank fees.</p>
        <p>India&apos;s capped domestic debit-card MDR is excluded because its cap and card subtype create a different model. Australia&apos;s page announces lower international pricing from 1 April 2027; the dated rule changes from 3.5% to 2.8% on that date, plus A$0.30 in both cases. Projections repeat the selected rate unchanged and do not account for future rate changes. Tax treatment that depends on an account&apos;s location, registration, or other facts is not guessed.</p>
        <AssumptionsPanel items={[
          'Verification date: 5 December 2026. Recheck Stripe pricing and your Dashboard before relying on an estimate.',
          'Stripe account country determines the preset; currency selection alone does not establish jurisdiction.',
          'Net proceeds are not profit unless all relevant business costs are entered.',
          'The calculator is independent and is not affiliated with or endorsed by Stripe.',
        ]} />
      </CalculatorSection>

      <CalculatorFAQ items={[
        { question: 'How much does Stripe charge on a $100 US domestic payment?', answer: <p>Using the verified 2.9% + $0.30 public rate, the estimate is $3.20 in fees and $96.80 net proceeds.</p> },
        { question: 'Are Stripe fees the same in every country?', answer: <p>No. Rates, card classifications, fixed fees, surcharges, and tax treatment can differ by the Stripe account country.</p> },
        { question: 'Does Stripe charge extra for international cards?', answer: <p>Some supported markets do. Choose the documented international classification or toggle only when it applies to that market.</p> },
        { question: 'Can I enter negotiated Stripe rates?', answer: <p>Yes. Choose custom pricing and enter the percentage and fixed components from your agreement. The result remains clearly labelled user-supplied.</p> },
        { question: 'Does the calculator include every Stripe fee?', answer: <p>No. It focuses on standard online card processing. The listed platform products and exceptional charges remain outside scope.</p> },
        { question: 'Are monthly projections guaranteed?', answer: <p>No. They repeat the current per-transaction estimate for identical payments and unchanged rates.</p> },
      ]} />
      <SourceReferences sources={sources} />
    </>
  );
}
