import { TikTokMoneyCalculator } from '../../../../../src/features/tiktokMoneyCalculator/TikTokMoneyCalculator.tsx';
import { tiktokContent, tiktokSeo } from '../../../../../src/features/tiktokMoneyCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(tiktokSeo);

export default function TikTokFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: tiktokSeo.title, description: tiktokSeo.description, canonicalRoute: tiktokSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'TikTok Money Calculator', description: tiktokSeo.description, canonicalRoute: tiktokSeo.canonicalRoute }),
    buildFaqData(tiktokContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <TikTokMoneyCalculator />
  </>;
}
