import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { DepopFeeCalculator } from '@/features/depopFeeCalculator/DepopFeeCalculator.tsx';
import { depopContent, depopSeo } from '@/features/depopFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(depopSeo), robots: { index: false, follow: false }};

export default function DepopFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: depopSeo.title, description: depopSeo.description, canonicalRoute: depopSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Depop Fee Calculator', description: depopSeo.description, canonicalRoute: depopSeo.canonicalRoute }),
    buildFaqData(depopContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <DepopFeeCalculator  relatedGuides={<RelatedGuides calculatorIds={['depop-fee']} />} />
  </>;
}
