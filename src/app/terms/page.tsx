import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms for using GyaanBucks calculators and informational content.',
  alternates: { canonical: 'https://gyaanbucks.com/terms' },
};

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Terms of Use"
      description="Terms governing access to GyaanBucks calculators, directories and informational content."
      path="/terms"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'purpose', label: 'Website purpose' },
        { id: 'responsibility', label: 'User responsibility' },
        { id: 'limitations', label: 'Limitations' },
        { id: 'availability', label: 'Availability' },
        { id: 'intellectual-property', label: 'Intellectual property' },
        { id: 'third-parties', label: 'Third parties' },
        { id: 'contact', label: 'Contact' },
      ]}
    >
      <section id="purpose"><h2>Website purpose and acceptance</h2><p>GyaanBucks provides browser-based calculators and explanatory content for general informational use. By using the website, you agree to use it lawfully and in accordance with these terms.</p></section>
      <section id="responsibility"><h2>User responsibility</h2><p>You are responsible for checking entered values, units, dates, currencies, jurisdictions and assumptions. Do not use the website to interfere with its operation, attempt unauthorized access or submit unlawful material.</p><p>You may use the tools for ordinary personal, educational and business calculations. Do not attempt to bypass administrative access controls, disrupt the service or misuse another person’s information.</p></section>
      <section id="limitations"><h2>Calculation limitations</h2><p>Results depend on user inputs and the methodology stated for each tool. They may omit fees, taxes, policy conditions or individual circumstances. Results are not official decisions or professional financial, tax, legal, educational or other advice.</p><p>Review the <Link href="/disclaimer">Disclaimer</Link> and <Link href="/calculation-methodology">Calculation Methodology</Link> before relying on an important estimate.</p></section>
      <section id="availability"><h2>Availability and modifications</h2><p>GyaanBucks may correct, update, suspend or remove content when needed. Continuous operation, error-free availability and permanent support for every feature are not guaranteed. Existing public URLs are preserved where appropriate, but no promise is made that every page will remain unchanged.</p></section>
      <section id="intellectual-property"><h2>Content and intellectual property</h2><p>The website’s original layout, explanations and source presentation may be protected by applicable intellectual-property rules. Factual formulas, official rules and third-party names remain subject to their respective legal status and ownership.</p></section>
      <section id="third-parties"><h2>Third-party references and platform independence</h2><p>Platform names may be used for factual identification. GyaanBucks is not an official calculator operated by, endorsed by or affiliated with a referenced marketplace, payment provider, social platform or other third party unless an explicit verified statement says otherwise.</p><p>Third-party links, prices and rules may change and are governed by the relevant provider.</p></section>
      <section id="contact"><h2>Questions and corrections</h2><p>Use the <Link href="/contact">contact page</Link> or <Link href="/corrections-policy">Corrections Policy</Link>. Nothing in these terms is intended to remove rights that cannot lawfully be waived. If you disagree with these terms, please discontinue use of the website.</p></section>
    </InfoPage>
  );
}
