import { TikTokEngagementCalculator } from '../../../../../src/features/tiktokEngagementCalculator/TikTokEngagementCalculator.tsx';
import { tiktokEngagementContent, tiktokEngagementSeo } from '../../../../../src/features/tiktokEngagementCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(tiktokEngagementSeo);

export default function TikTokEngagementCalculatorFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: tiktokEngagementSeo.title, description: tiktokEngagementSeo.description, canonicalRoute: tiktokEngagementSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'TikTok Engagement Rate Calculator', description: tiktokEngagementSeo.description, canonicalRoute: tiktokEngagementSeo.canonicalRoute }),
    buildFaqData(tiktokEngagementContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <TikTokEngagementCalculator />
  </>;
}
