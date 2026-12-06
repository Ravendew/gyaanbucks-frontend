import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Corrections Policy',
  description: 'How to report incorrect calculations, outdated rules, broken links, unclear explanations or accessibility issues.',
  alternates: { canonical: 'https://gyaanbucks.com/corrections-policy' },
};

const reportHref = 'mailto:support@gyaanbucks.com?subject=GyaanBucks%20correction%20report&body=Calculator%20or%20page%3A%20%0APage%20URL%3A%20%0ANon-sensitive%20example%20inputs%3A%20%0AExpected%20result%3A%20%0AActual%20result%3A%20%0AOfficial%20reference%20(if%20available)%3A%20';

export default function CorrectionsPolicyPage() {
  return (
    <InfoPage
      eyebrow="Editorial standards"
      title="Corrections Policy"
      description="How users can report calculation, content, link and accessibility problems for review."
      path="/corrections-policy"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'reportable-issues', label: 'Reportable issues' },
        { id: 'what-to-include', label: 'What to include' },
        { id: 'sensitive-data', label: 'Sensitive data' },
        { id: 'review-process', label: 'Review process' },
      ]}
    >
      <section id="reportable-issues"><h2>Issues you can report</h2><ul><li>Incorrect formulas or calculation results.</li><li>Outdated platform fees, tax years, examination rules or cut-off information.</li><li>Broken internal links or invalid routes.</li><li>Misleading, incomplete or unclear educational explanations.</li><li>Keyboard, screen-reader, contrast, mobile or other accessibility problems.</li></ul></section>
      <section id="what-to-include"><h2>Information that helps review</h2><p>Include the calculator or page name, URL, non-sensitive example inputs, expected result, actual result and a relevant official reference when available.</p><p><a href={reportHref}>Email a correction report to support@gyaanbucks.com</a>.</p></section>
      <section id="sensitive-data"><h2>Do not include sensitive information</h2><blockquote><p>Never send passwords, account credentials, payment card details, private platform exports, government identifiers or unnecessary personal financial information.</p></blockquote></section>
      <section id="review-process"><h2>How we aim to review corrections</h2><ol><li>Reproduce or clarify the reported issue.</li><li>Check the implemented formula and applicable source or scope.</li><li>Add or update automated tests when appropriate.</li><li>Correct the affected calculation or explanation when the issue is confirmed.</li><li>Check the correction and related examples before releasing the update.</li></ol><p>This describes the intended process and does not guarantee a response, resolution or publication time. General enquiries can use the <Link href="/contact">contact page</Link>.</p><p>A confirmed formula error may require a code change and a revised example; an outdated rate may require a new source and effective date. Typographical corrections can be handled separately. We aim to explain material changes on affected pages when practical.</p></section>
    </InfoPage>
  );
}
