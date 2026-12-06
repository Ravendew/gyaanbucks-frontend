import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { EtsyFeeCalculator } from '@/features/etsyFeeCalculator/EtsyFeeCalculator.tsx';
import { etsyContent, etsySeo } from '@/features/etsyFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(etsySeo), robots: { index: false, follow: false }};

export default function EtsyFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: etsySeo.title, description: etsySeo.description, canonicalRoute: etsySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Etsy Fee & Profit Calculator', description: etsySeo.description, canonicalRoute: etsySeo.canonicalRoute }),
    buildFaqData(etsyContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <EtsyFeeCalculator  relatedGuides={<RelatedGuides calculatorIds={['etsy-fee-profit']} />} />
  </>;
}
