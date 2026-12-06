import { AmazonFbaCalculator } from '../../../../../src/features/amazonFbaCalculator/AmazonFbaCalculator.tsx';
import { amazonContent, amazonSeo } from '../../../../../src/features/amazonFbaCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(amazonSeo);

export default function AmazonFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: amazonSeo.title, description: amazonSeo.description, canonicalRoute: amazonSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Amazon FBA Fee & Profit Calculator', description: amazonSeo.description, canonicalRoute: amazonSeo.canonicalRoute }),
    buildFaqData(amazonContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <AmazonFbaCalculator />
  </>;
}
