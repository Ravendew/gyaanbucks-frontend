import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { InstagramEngagementCalculator } from '@/features/instagramEngagementCalculator/InstagramEngagementCalculator.tsx';
import { instagramContent, instagramSeo } from '@/features/instagramEngagementCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(instagramSeo), robots: { index: false, follow: false }};

export default function InstagramEngagementFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: instagramSeo.title, description: instagramSeo.description, canonicalRoute: instagramSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Instagram Engagement Rate Calculator', description: instagramSeo.description, canonicalRoute: instagramSeo.canonicalRoute }),
    buildFaqData(instagramContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <InstagramEngagementCalculator  relatedGuides={<RelatedGuides calculatorIds={['instagram-engagement-rate']} />} />
  </>;
}
