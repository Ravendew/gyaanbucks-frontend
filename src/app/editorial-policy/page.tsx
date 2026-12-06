import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Editorial Policy',
  description: 'GyaanBucks standards for calculator research, explanations, testing, publication and corrections.',
  alternates: { canonical: 'https://gyaanbucks.com/editorial-policy' },
};

export default function EditorialPolicyPage() {
  return (
    <InfoPage
      eyebrow="Editorial standards"
      title="Editorial Policy"
      description="How calculator topics, formulas, explanations, testing and corrections are handled before and after publication."
      path="/editorial-policy"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'selection', label: 'Topic selection' },
        { id: 'research', label: 'Research and sources' },
        { id: 'explanations', label: 'Explanations' },
        { id: 'testing', label: 'Testing and review' },
        { id: 'updates', label: 'Updates and corrections' },
        { id: 'independence', label: 'Commercial independence' },
      ]}
    >
      <section id="selection"><h2>Calculator topic selection</h2><p>Topics should answer a real calculation question, have a clearly defined formula or rule set and provide value beyond a placeholder page. Planned inventory is not treated as published availability.</p></section>
      <section id="research"><h2>Formula research and official sources</h2><p>Rule-dependent calculators should rely on authoritative documentation where it exists, identify the applicable jurisdiction or examination year and record relevant effective or verification dates. Secondary sources may help explain a topic but should not silently replace an official fee schedule or notification.</p><p>For platform fees, we distinguish account markets, payment methods, fee tiers and other conditions. A rate that applies in one country may not apply in another. When a reliable rate is unavailable, a tool should identify the gap or request a user-supplied assumption.</p></section>
      <section id="explanations"><h2>Original explanations and examples</h2><p>Explanations should describe inputs, assumptions, method, result and limitations in plain language. Worked examples must use internally consistent values and must not imply that a result is professional advice or an official decision.</p><p>Examples are intended to demonstrate a method, not promise a particular outcome. For instance, a creator earnings example may use an assumed RPM to illustrate arithmetic; it must not present that assumption as a guaranteed platform payment.</p></section>
      <section id="testing"><h2>Fact checking, calculation testing and review</h2><p>Implemented processes include code-level validation, automated unit tests for selected calculation utilities, registry validation, builds and browser regression tests. Rule-based content should be checked against its cited scope before publication.</p><blockquote><p>Automated checks help identify calculation and implementation errors, but they do not replace editorial judgment. Readers should check the cited source when a result affects an important decision.</p></blockquote><p>Future publication approval should include formula review, sources, test evidence, editorial review status and owner approval.</p></section>
      <section id="updates"><h2>Updates and correction handling</h2><p>Material rule changes should trigger source re-verification, calculation tests and content updates. Reports can be submitted under the <Link href="/corrections-policy">Corrections Policy</Link>. Last-updated dates should change only when the relevant page is actually revised.</p></section>
      <section id="independence"><h2>Commercial independence</h2><p>Advertising remains disabled and does not determine calculator results. Future commercial relationships or advertising must not override formula accuracy or hide material limitations. Third-party platform names are used for factual identification and do not imply endorsement or affiliation.</p></section>
    </InfoPage>
  );
}
