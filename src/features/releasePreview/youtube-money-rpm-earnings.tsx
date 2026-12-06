import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { YoutubeEarningsCalculator } from '@/features/youtubeEarningsCalculator/YoutubeEarningsCalculator.tsx';
import { youtubeContent, youtubeSeo } from '@/features/youtubeEarningsCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(youtubeSeo), robots: { index: false, follow: false }};

export default function YoutubeFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: youtubeSeo.title, description: youtubeSeo.description, canonicalRoute: youtubeSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'YouTube Money, RPM & Earnings Calculator', description: youtubeSeo.description, canonicalRoute: youtubeSeo.canonicalRoute }),
    buildFaqData(youtubeContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <YoutubeEarningsCalculator  relatedGuides={<RelatedGuides calculatorIds={['youtube-money-rpm-earnings']} />} />
  </>;
}
