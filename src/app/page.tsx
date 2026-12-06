import RelatedGuides from '@/components/cms/RelatedGuides';
import type { Metadata } from 'next';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot/AdSlot';
import CalculatorSearch from '@/components/CalculatorSearch/CalculatorSearch';
import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import BusinessCategories from '@/components/Homepage/BusinessCategories';
import CalculatorDirectory from '@/components/Homepage/CalculatorDirectory';
import FeaturedCalculators from '@/components/Homepage/FeaturedCalculators';
import HomeCalculator from '@/components/HomeCalculator/HomeCalculator';
import { businessHomepageLaunchConfig } from '@/config/businessHomepage';
import {
  publishedCalculatorCategories,
  publishedCalculators,
} from '@/data/calculatorRegistry';
import { buildHomepageDiscoveryModel } from '@/lib/homepageDiscovery';
import { getPublishedPosts } from '@/lib/cms/queries';
import styles from './page.module.css';

const homepage = buildHomepageDiscoveryModel(
  publishedCalculators,
  publishedCalculatorCategories,
  businessHomepageLaunchConfig,
);

const currentMetadata: Metadata = {
  title: { absolute: 'GyaanBucks - Free Online Calculators & Educational Tools' },
  description:
    'Use free online calculators for age, dates, school admission, mortgage planning, mathematics and everyday questions.',
  keywords: [
    'free online calculators',
    'age calculator',
    'date difference calculator',
    'school admission age calculator',
    'mortgage calculator',
    'scientific calculator',
  ],
  alternates: { canonical: 'https://gyaanbucks.com' },
  openGraph: {
    title: 'GyaanBucks - Free Online Calculators',
    description:
      'Practical calculators for age, dates, education, mortgage planning, mathematics and everyday questions.',
    url: 'https://gyaanbucks.com',
    siteName: 'GyaanBucks',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GyaanBucks - Free Online Calculators',
    description:
      'Use practical calculators online without creating an account.',
    images: ['/og-image.png'],
  },
};

const futureBusinessMetadata: Metadata = {
  title: { absolute: 'Free Online Business Calculators - GyaanBucks' },
  description:
    'Calculate fees, estimate earnings, price services and explore published tools for online businesses.',
  alternates: { canonical: 'https://gyaanbucks.com' },
  openGraph: {
    title: { absolute: 'Free Online Business Calculators - GyaanBucks' },
    description:
      'Published calculators for marketplace sellers, freelancers, creators and online businesses.',
    url: 'https://gyaanbucks.com',
    siteName: 'GyaanBucks',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: { absolute: 'Free Online Business Calculators - GyaanBucks' },
    description:
      'Published calculators for marketplace sellers, freelancers, creators and online businesses.',
    images: ['/og-image.png'],
  },
};

export const metadata = homepage.businessMode
  ? futureBusinessMetadata
  : currentMetadata;

const currentFaqs = [
  {
    question: 'Are GyaanBucks calculators free to use?',
    answer:
      'Yes. Every calculator currently listed on GyaanBucks is free to use without creating an account.',
  },
  {
    question: 'Which calculators are available now?',
    answer:
      'Current tools cover age and date calculations, school and UPSC age checks, mortgage planning, everyday arithmetic and an entertainment-only love calculator.',
  },
  {
    question: 'Do calculator inputs leave my browser?',
    answer:
      'The published calculators perform their calculations in your browser. GyaanBucks does not require an account to use them.',
  },
  {
    question: 'Are calculator results professional advice?',
    answer:
      'No. Results are informational estimates. Check official rules or a qualified professional when a financial, legal or eligibility decision depends on the answer.',
  },
];

const businessFaqs = [
  {
    question: 'Are the business calculators free?',
    answer:
      'Yes. Published GyaanBucks business calculators are free to use and do not require registration.',
  },
  {
    question: 'How are fees and earnings calculated?',
    answer:
      'Each published calculator explains its inputs, assumptions, methodology, applicable market and effective rule period where relevant.',
  },
  ...currentFaqs.slice(2),
];

export default async function Home() {
  const faqs = homepage.businessMode ? businessFaqs : currentFaqs;
  const latestPosts = await getPublishedPosts(3);

  return (
    <>
      <Header />
      <main data-homepage-mode={homepage.businessMode ? 'business' : 'general'}>
        <section className={styles.introduction}>
          <div className={styles.introductionInner}>
            <h1>{homepage.introduction.title}</h1>
            <p>{homepage.introduction.description}</p>
            <div className={styles.searchWrap}>
              <CalculatorSearch inputId="homepage-calculator-search" compact />
            </div>
            <ul className={styles.benefits} aria-label="Calculator benefits">
              {homepage.introduction.benefits.map((benefit) => (
                <li key={benefit}>
                  <span aria-hidden="true">✓</span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FeaturedCalculators
          calculators={homepage.featuredCalculators}
          businessMode={homepage.businessMode}
        />
        <AdSlot placement="homepage-after-featured" />

        <BusinessCategories categories={homepage.businessCategories} />
        <CalculatorDirectory groups={homepage.businessDirectory} variant="business" />

        <CalculatorDirectory
          groups={homepage.otherCalculatorGroups}
          variant="general"
        />
        <div className={styles.allToolsAction}>
          <Link href="/tools">Browse all published calculators →</Link>
        </div>
        <AdSlot placement="homepage-between-sections" />

        <section className={styles.calculatorHeading} aria-labelledby="homepage-calculator-title">
          <div>
            <h2 id="homepage-calculator-title">Basic and Scientific Calculator</h2>
            <p>
              Enter an expression or use the on-screen keypad for everyday and
              scientific calculations.
            </p>
          </div>
        </section>
        <HomeCalculator />
        <RelatedGuides calculatorIds={['home-calculator']} />

        {latestPosts.length > 0 && <section className={styles.methodology} aria-labelledby="latest-guides-title"><div className={styles.sectionInner}><div className={styles.sectionHeading}><h2 id="latest-guides-title">Latest guides</h2><p>Published explanations and practical calculator guidance.</p></div><div className={styles.methodologyGrid}>{latestPosts.map(post=><article key={post.id}><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.excerpt}</p><Link href={`/blog/${post.slug}`}>Read guide →</Link></article>)}</div></div></section>}

        <section className={styles.methodology} aria-labelledby="methodology-title">
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeading}>
              <h2 id="methodology-title">How GyaanBucks Calculators Are Built</h2>
              <p>
                We aim to make inputs, assumptions and results understandable
                without hiding important limitations.
              </p>
            </div>
            <div className={styles.methodologyGrid}>
              <article>
                <span aria-hidden="true">∑</span>
                <h3>Transparent calculations</h3>
                <p>Calculator pages explain their purpose, inputs and relevant methodology.</p>
              </article>
              <article>
                <span aria-hidden="true">✓</span>
                <h3>Rule-aware tools</h3>
                <p>Where rules vary by year or jurisdiction, the applicable scope and limitations are identified.</p>
              </article>
              <article>
                <span aria-hidden="true">↗</span>
                <h3>Useful, not definitive</h3>
                <p>Results support planning and understanding; they do not replace official or professional advice.</p>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.faq} aria-labelledby="homepage-faq-title">
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeading}>
              <h2 id="homepage-faq-title">Frequently Asked Questions</h2>
            </div>
            <div className={styles.faqGrid}>
              {faqs.map((faq) => (
                <article key={faq.question}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
