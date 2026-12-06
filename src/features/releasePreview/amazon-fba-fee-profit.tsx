import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { AmazonFbaCalculator } from '@/features/amazonFbaCalculator/AmazonFbaCalculator.tsx';
import { amazonContent, amazonSeo } from '@/features/amazonFbaCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(amazonSeo), robots: { index: false, follow: false }};

export default function AmazonFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: amazonSeo.title, description: amazonSeo.description, canonicalRoute: amazonSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Amazon FBA Fee & Profit Calculator', description: amazonSeo.description, canonicalRoute: amazonSeo.canonicalRoute }),
    buildFaqData(amazonContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <AmazonFbaCalculator  relatedGuides={<RelatedGuides calculatorIds={['amazon-fba-fee-profit']} />} />
  </>;
}
