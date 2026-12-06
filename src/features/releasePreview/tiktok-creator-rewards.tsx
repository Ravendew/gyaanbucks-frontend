import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { TikTokMoneyCalculator } from '@/features/tiktokMoneyCalculator/TikTokMoneyCalculator.tsx';
import { tiktokContent, tiktokSeo } from '@/features/tiktokMoneyCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(tiktokSeo), robots: { index: false, follow: false }};

export default function TikTokFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: tiktokSeo.title, description: tiktokSeo.description, canonicalRoute: tiktokSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'TikTok Money Calculator', description: tiktokSeo.description, canonicalRoute: tiktokSeo.canonicalRoute }),
    buildFaqData(tiktokContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <TikTokMoneyCalculator  relatedGuides={<RelatedGuides calculatorIds={['tiktok-creator-rewards']} />} />
  </>;
}
