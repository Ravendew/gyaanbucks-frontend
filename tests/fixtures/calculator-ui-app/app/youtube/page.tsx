import { YoutubeEarningsCalculator } from '../../../../../src/features/youtubeEarningsCalculator/YoutubeEarningsCalculator.tsx';
import { youtubeContent, youtubeSeo } from '../../../../../src/features/youtubeEarningsCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(youtubeSeo);

export default function YoutubeFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: youtubeSeo.title, description: youtubeSeo.description, canonicalRoute: youtubeSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'YouTube Money, RPM & Earnings Calculator', description: youtubeSeo.description, canonicalRoute: youtubeSeo.canonicalRoute }),
    buildFaqData(youtubeContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <YoutubeEarningsCalculator />
  </>;
}
