import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { UniversalEngagementCalculator } from '@/features/universalEngagementCalculator/UniversalEngagementCalculator.tsx';
import { universalContent, universalSeo } from '@/features/universalEngagementCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(universalSeo), robots: { index: false, follow: false }};

export default function UniversalEngagementFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: universalSeo.title, description: universalSeo.description, canonicalRoute: universalSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Engagement Rate Calculator', description: universalSeo.description, canonicalRoute: universalSeo.canonicalRoute }),
    buildFaqData(universalContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <UniversalEngagementCalculator  relatedGuides={<RelatedGuides calculatorIds={['influencer-engagement-rate']} />} />
  </>;
}
