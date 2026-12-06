import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPageLayout from '@/components/ToolPageLayout/ToolPageLayout';
import UpscAgeClient from './UpscAgeClient';
import styles from './page.module.css';

const pageUrl = 'https://gyaanbucks.com/tools/age-calculator/upsc-age-calculator';
const notificationUrl =
  'https://upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf';

export const metadata: Metadata = {
  title: 'UPSC CSE 2026 Age Calculator - Official Cutoff Rules',
  description:
    'Check the UPSC Civil Services Examination 2026 age window as on 1 August 2026 for General/EWS, OBC, SC/ST and PwBD combinations.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'UPSC CSE 2026 Age Calculator',
    description: 'An age-only check based on the official CSE 2026 notification.',
    url: pageUrl,
    siteName: 'GyaanBucks',
    type: 'website',
  },
};

const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'UPSC CSE 2026 Age Calculator',
  url: pageUrl,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'All',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What date is used for UPSC CSE 2026 age?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The official Civil Services Examination 2026 notification measures age on 1 August 2026.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does this tool decide complete UPSC eligibility?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. It checks only the notified age window for the represented categories. Other official eligibility conditions still apply.',
      },
    },
  ],
};

export default function UpscAgePage() {
  const hero = (
    <div className={styles.hero}>
      <div className={styles.heroInner}>
        <p className={styles.eyebrow}>Verified CSE 2026 Age Tool</p>
        <h1>UPSC CSE 2026 Age Calculator</h1>
        <p>
          Check age as on 1 August 2026 using the boundaries and category
          relaxations stated in the official CSE 2026 notification.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPageLayout hero={hero} calculatorId="upsc-age">
      <script id="upsc-age-webapplication-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationSchema) }} />
      <script id="upsc-age-faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <UpscAgeClient />

      <section className={styles.contentBlock}>
        <h2>Rules used for Civil Services Examination 2026</h2>
        <p>
          UPSC Examination Notice No. 05/2026-CSE states that a candidate must
          have attained 21 years and must not have attained 32 years on 1
          August 2026. For the unrelaxed window, the notified date-of-birth
          range is 2 August 1994 through 1 August 2005.
        </p>
        <p>
          The notification provides up to three years of upper-age relaxation
          for eligible OBC candidates, five years for SC/ST candidates and ten
          years for specified Persons with Benchmark Disabilities. It also
          states that SC/ST or OBC relaxation can be cumulative with PwBD where
          applicable. That produces under-35, under-37, under-42, under-45 and
          under-47 boundaries for the combinations shown by this tool.
        </p>
        <p>
          The official notice includes additional Defence Services and
          Ex-servicemen provisions that this calculator does not evaluate. It
          also contains requirements covering nationality, education, attempts,
          certificates, medical standards and other matters.
        </p>
        <p>
          Read the{' '}
          <a href={notificationUrl} target="_blank" rel="noreferrer">
            official UPSC CSE 2026 notification
          </a>{' '}
          before applying. The Commission’s decision determines eligibility.
        </p>

        <h2>Why the upper boundary is exclusive</h2>
        <p>
          “Must not have attained 32 years” means a General/EWS candidate who
          turned 32 on 1 August 2026 is outside the unrelaxed window. The
          previous calculator incorrectly treated the completed age of 32 as
          eligible. This tool checks the notified date-of-birth boundary
          directly.
        </p>

        <h2>Related date calculators</h2>
        <p>
          Use the <Link href="/tools/age-calculator">Age Calculator</Link> for
          current age, the{' '}
          <Link href="/tools/age-calculator/age-by-dob">Age by DOB Calculator</Link>{' '}
          for another target date, or the{' '}
          <Link href="/tools/age-calculator/date-difference-calculator">
            Date Difference Calculator
          </Link>{' '}
          for a general interval.
        </p>
      </section>

      <section className={styles.faqSection}>
        <h2>UPSC CSE 2026 Age FAQs</h2>
        <div className={styles.faqItem}><h3>Can I change the examination year?</h3><p>No. The encoded rules are deliberately limited to the officially verified 2026 examination notice.</p></div>
        <div className={styles.faqItem}><h3>Is EWS given an age relaxation?</h3><p>The CSE 2026 notice uses the unrelaxed upper-age boundary for General/EWS in this age calculation.</p></div>
        <div className={styles.faqItem}><h3>Is the result a final eligibility decision?</h3><p>No. It is an age-only result for the categories represented. Check every condition in the official notice.</p></div>
      </section>
    </ToolPageLayout>
  );
}
