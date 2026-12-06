import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { TikTokEngagementCalculator } from '@/features/tiktokEngagementCalculator/TikTokEngagementCalculator.tsx';
import { tiktokEngagementContent, tiktokEngagementSeo } from '@/features/tiktokEngagementCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(tiktokEngagementSeo), robots: { index: false, follow: false }};

export default function TikTokEngagementCalculatorFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: tiktokEngagementSeo.title, description: tiktokEngagementSeo.description, canonicalRoute: tiktokEngagementSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'TikTok Engagement Rate Calculator', description: tiktokEngagementSeo.description, canonicalRoute: tiktokEngagementSeo.canonicalRoute }),
    buildFaqData(tiktokEngagementContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <TikTokEngagementCalculator  relatedGuides={<RelatedGuides calculatorIds={['tiktok-engagement-rate']} />} />
  </>;
}
