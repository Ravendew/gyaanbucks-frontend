import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';
import { businessHomepageLaunchConfig } from '@/config/businessHomepage';
import { publishedCalculatorCategories, publishedCalculators } from '@/data/calculatorRegistry';
import { buildPublicDiscoveryModel } from '@/lib/publicDiscovery';

export const metadata: Metadata = {
  title: 'About GyaanBucks',
  description: 'Learn what GyaanBucks provides, how its calculators are built and the limitations of informational estimates.',
  alternates: { canonical: 'https://gyaanbucks.com/about' },
};

export default function AboutPage() {
  const discovery = buildPublicDiscoveryModel(
    publishedCalculators,
    publishedCalculatorCategories,
    businessHomepageLaunchConfig,
  );

  return (
    <InfoPage
      eyebrow="About GyaanBucks"
      title="Practical calculators with transparent scope"
      description={discovery.businessMode
        ? 'GyaanBucks provides free browser-based calculators for business planning and everyday questions.'
        : 'GyaanBucks provides free browser-based calculators for age, dates, education, mortgage planning, mathematics and everyday questions.'}
      path="/about"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'what-we-provide', label: 'What we provide' },
        { id: 'who-it-is-for', label: 'Who it is for' },
        { id: 'our-approach', label: 'Our approach' },
        { id: 'limitations', label: 'Limitations' },
      ]}
    >
      <section id="what-we-provide">
        <h2>What GyaanBucks provides</h2>
        <p>Our calculator directory brings together tools for everyday decisions. The current collection contains {publishedCalculators.length} published tools across {publishedCalculatorCategories.length} non-empty categories.</p>
        <p>Most calculations run in the browser and do not require an account. The website also provides explanations, methodology notes and links to relevant limitations.</p>
        <p><Link href="/tools">Browse all published calculators</Link>.</p>
      </section>
      <section id="who-it-is-for">
        <h2>Who the website is for</h2>
        <p>Current tools serve general users, students, parents and people working through date, eligibility, mortgage or everyday calculation questions.</p>
        <p>Our business calculator collection is designed around practical questions such as how much a seller keeps after fees or how to compare revenue with costs. Tools appear in the public directory when they are released.</p>
      </section>
      <section id="our-approach">
        <h2>Transparent calculation approach</h2>
        <p>Reusable calculation logic, input validation, unit tests and browser regression tests are used where implemented. Rule-dependent tools identify the examination year, jurisdiction or other applicable scope when that information matters.</p>
        <p>Read the dedicated <Link href="/calculation-methodology">Calculation Methodology</Link> and <Link href="/editorial-policy">Editorial Policy</Link> for the standards used before publication.</p>
      <p>For example, a date calculator can help you plan around a deadline, while a mortgage estimate can help you compare loan scenarios. In both cases, the explanation matters as much as the number: it tells you what the result includes and what it leaves out.</p></section>
      <section id="limitations">
        <h2>Limitations and corrections</h2>
        <p>Calculator outputs are informational estimates. They may not include every fee, policy, tax treatment, lender condition or individual circumstance. Important decisions should be checked against official documents or a qualified professional.</p>
        <p>To report a problem, use the <Link href="/corrections-policy">Corrections Policy</Link> or <Link href="/contact">contact page</Link>. If a result surprises you, check the inputs and the worked example first. We welcome reports that help make our tools clearer and more useful.</p>
      </section>
    </InfoPage>
  );
}
