import type { Metadata } from 'next';
import AdSlot from '@/components/AdSlot/AdSlot';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import CalculatorDirectory from '@/components/CalculatorDirectory/CalculatorDirectory';
import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import { businessHomepageLaunchConfig } from '@/config/businessHomepage';
import {
  publishedCalculatorCategories,
  publishedCalculators,
} from '@/data/calculatorRegistry';
import { buildPublicDiscoveryModel } from '@/lib/publicDiscovery';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Free Online Calculators - Age, Dates, Mortgage & More',
  description:
    'Browse all published GyaanBucks calculators by category and search by name, purpose or keyword.',
  alternates: { canonical: 'https://gyaanbucks.com/tools' },
  openGraph: {
    title: 'All Published Calculators - GyaanBucks',
    description:
      'Find published calculators for age, dates, education, mortgage planning, mathematics and everyday questions.',
    url: 'https://gyaanbucks.com/tools',
    siteName: 'GyaanBucks',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'All Published Calculators - GyaanBucks',
    description: 'Search and browse every currently published GyaanBucks calculator.',
    images: ['/og-image.png'],
  },
};

const faqs = [
  {
    question: 'Are all calculators in this directory available now?',
    answer:
      'Yes. The directory is generated from the published calculator registry and excludes planned or unavailable tools.',
  },
  {
    question: 'Can I search by a calculation purpose?',
    answer:
      'Yes. Search matches calculator names, descriptions and relevant keywords. You can also narrow results to one published category.',
  },
  {
    question: 'Do filters create separate indexed pages?',
    answer:
      'No. Search and category filters operate on this directory page without creating additional indexable URLs.',
  },
];

export default function ToolsPage() {
  const discovery = buildPublicDiscoveryModel(
    publishedCalculators,
    publishedCalculatorCategories,
    businessHomepageLaunchConfig,
  );

  return (
    <>
      <Header />
      <main className={styles.page} data-tools-mode={discovery.businessMode ? 'business' : 'general'}>
        <div className={styles.breadcrumbWrap}>
          <Breadcrumbs
            schemaId="tools-breadcrumb-schema"
            items={[
              { name: 'Home', path: '/' },
              { name: 'All Calculators', path: '/tools' },
            ]}
          />
        </div>

        <section className={styles.introduction}>
          <div className={styles.introductionInner}>
            <p className={styles.eyebrow}>Calculator directory</p>
            <h1>All Published Calculators</h1>
            <p className={styles.description}>
              Search and browse {publishedCalculators.length} working calculators across{' '}
              {discovery.orderedGroups.length} published categories. Every link opens an available tool.
            </p>
            <dl className={styles.summary}>
              <div><dt>Calculators</dt><dd>{publishedCalculators.length}</dd></div>
              <div><dt>Categories</dt><dd>{discovery.orderedGroups.length}</dd></div>
              <div><dt>Access</dt><dd>Free</dd></div>
            </dl>
          </div>
        </section>

        <div className={styles.directoryWrap}>
          <CalculatorDirectory
            calculators={publishedCalculators}
            groups={discovery.orderedGroups}
          />
        </div>
        <AdSlot placement="directory-after-groups" />

        <section className={styles.information} aria-labelledby="directory-information-title">
          <div>
            <h2 id="directory-information-title">Choose the right calculator</h2>
            <p>
              Start with the category that best matches your question, then review the calculator description before entering values. Date and age tools handle calendar-based questions, education tools identify their applicable rules, and the mortgage calculator provides an estimated reducing-balance schedule.
            </p>
          </div>
          <div className={styles.notice}>
            <strong>Informational results</strong>
            <p>Calculator outputs support planning and understanding. Confirm official rules or professional advice when a decision depends on the result.</p>
          </div>
        </section>

        <section className={styles.faq} aria-labelledby="directory-faq-title">
          <h2 id="directory-faq-title">Calculator Directory FAQ</h2>
          <div className={styles.faqGrid}>
            {faqs.map((faq) => (
              <article key={faq.question}>
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
