import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Calculator Disclaimer',
  description: 'Important limitations for financial, business, education and general-purpose GyaanBucks estimates.',
  alternates: { canonical: 'https://gyaanbucks.com/disclaimer' },
};

export default function DisclaimerPage() {
  return (
    <InfoPage
      eyebrow="Important information"
      title="Disclaimer"
      description="GyaanBucks calculators and supporting explanations provide general informational estimates."
      path="/disclaimer"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'estimates', label: 'Informational estimates' },
        { id: 'financial-business', label: 'Financial and business' },
        { id: 'tax-platform', label: 'Tax and platform rules' },
        { id: 'education', label: 'Education and eligibility' },
        { id: 'independence', label: 'Platform independence' },
        { id: 'professional-advice', label: 'Professional advice' },
      ]}
    >
      <section id="estimates"><h2>Results depend on inputs and assumptions</h2><p>Results depend on the values, dates, units, categories and other assumptions entered by the user. A technically correct formula can still produce an unsuitable result when the inputs or applicable rules are wrong.</p><p>If a result differs from an official statement or your own calculation, compare the inputs, units and rounding method before relying on it. Suspected errors should be reported through the <Link href="/corrections-policy">Corrections Policy</Link>.</p></section>
      <section id="financial-business"><h2>Financial and business estimates</h2><p>Mortgage, fee, profit, pricing, revenue, creator-earnings and other business outputs are estimates. Actual outcomes may differ because of fees, taxes, exchange rates, refunds, chargebacks, tiered pricing, lender conditions, contracts or market changes.</p><p>A revenue estimate is not a profit forecast. A seller may incur shipping, returns and overhead beyond a platform fee, and a creator may have production costs or taxes. Review which items your selected calculator includes before comparing results.</p></section>
      <section id="tax-platform"><h2>Tax estimates and changing platform fees</h2><p>Tax treatment depends on jurisdiction, tax year and individual circumstances. Platform pricing and fee rules can change without notice. Always confirm the applicable official documentation and effective date.</p></section>
      <section id="education"><h2>Educational and eligibility calculations</h2><p>School admission and examination age tools do not make official eligibility decisions. Verify the correct cut-off date, category, examination year and official notification with the relevant institution or authority.</p><p>The Love Calculator remains an entertainment-only tool without scientific or predictive meaning.</p></section>
      <section id="independence"><h2>Independent third-party references</h2><p>GyaanBucks is not an official calculator operated by a referenced marketplace, payment service, creator platform or other third party. Use of a platform name is for factual identification and does not imply endorsement, partnership or affiliation.</p></section>
      <section id="professional-advice"><h2>When professional advice is appropriate</h2><p>Consult an appropriately qualified professional or official authority when a financial, tax, legal, contractual, eligibility or other important decision depends on the result. No financial, tax or legal advisory status is claimed.</p></section>
    </InfoPage>
  );
}
