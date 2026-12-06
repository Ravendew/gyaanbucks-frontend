import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Calculation Methodology',
  description: 'How GyaanBucks selects formulas, validates inputs, handles rounding and tests calculator edge cases.',
  alternates: { canonical: 'https://gyaanbucks.com/calculation-methodology' },
};

export default function CalculationMethodologyPage() {
  return (
    <InfoPage
      eyebrow="Calculation standards"
      title="Calculation Methodology"
      description="The implemented approach to formulas, browser processing, validation, precision, testing and assumption disclosure."
      path="/calculation-methodology"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'processing', label: 'Browser processing' },
        { id: 'formula-selection', label: 'Formula selection' },
        { id: 'validation', label: 'Validation and precision' },
        { id: 'testing', label: 'Testing' },
        { id: 'assumptions', label: 'Assumptions' },
        { id: 'future-business', label: 'Future business tools' },
      ]}
    >
      <section id="processing"><h2>Frontend calculation processing</h2><p>Published calculators are implemented in the frontend and are designed to calculate entered values in the browser. They do not require a user account or calculation API.</p><p>Analytics and hosting remain separate technologies, so users should still avoid entering unnecessary sensitive information.</p></section>
      <section id="formula-selection"><h2>Formula and rule selection</h2><p>General mathematical formulas are implemented as reusable logic where practical. Calendar utilities use shared date parsing and calendar-day calculations. Rule-dependent tools identify their applicable year or scope rather than presenting incomplete eligibility logic as universal.</p></section>
      <section id="validation"><h2>Input validation, rounding and precision</h2><p>Inputs are checked for supported formats, valid dates and relevant numeric constraints. Results are formatted to an appropriate level of precision for the tool.</p><p>The mortgage calculator uses a reducing-balance amortization schedule, handles zero interest and adjusts the final payment to close the remaining balance after currency rounding. Display rounding can still differ from a provider’s internal method.</p><p>For example, a sale of 100 with a fee of 3 leaves 97 before other expenses. A profit margin uses revenue as its denominator, whereas markup uses cost. These definitions must remain distinct even when the same inputs are used. When a denominator is zero, a percentage may be undefined rather than zero.</p></section>
      <section id="testing"><h2>Boundary, unit and browser testing</h2><p>Current automated coverage includes calendar month ends, leap years, identical and invalid dates, DST-independent calendar differences, UPSC CSE 2026 age boundaries, mortgage schedules, safe mathematical parsing, registry exclusions and publication-aware discovery.</p><p>Real Chrome regression suites cover responsive navigation, search, filters, calculator keypad input, physical keyboards, numpads, paste, scientific modes and console errors. Test coverage reduces risk but is not a guarantee that every possible input or environment is error-free.</p></section>
      <section id="assumptions"><h2>Assumption disclosure and limitations</h2><p>Calculator pages should state important assumptions, scope and limitations. Outputs are estimates based on supplied inputs; users remain responsible for selecting correct units, dates, rates, categories and jurisdiction.</p><p>See the <Link href="/disclaimer">Disclaimer</Link> and report suspected problems through the <Link href="/corrections-policy">Corrections Policy</Link>.</p></section>
      <section id="future-business"><h2>Standards for business calculators</h2><p>A platform, tax or business calculator should identify official sources, jurisdiction, supported currency, fee effective date where documented, verification date, conditional or tiered fees, tax year where relevant and user-supplied assumptions.</p><p>Source changes should trigger re-verification and regression tests. Verified platform-fee rule records may be prepared and tested before publication, but they do not make a calculator public or substitute for human editorial review and explicit owner approval.</p></section>
    </InfoPage>
  );
}
