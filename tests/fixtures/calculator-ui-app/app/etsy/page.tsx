import { EtsyFeeCalculator } from '../../../../../src/features/etsyFeeCalculator/EtsyFeeCalculator.tsx';
import { etsyContent, etsySeo } from '../../../../../src/features/etsyFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(etsySeo);

export default function EtsyFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: etsySeo.title, description: etsySeo.description, canonicalRoute: etsySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Etsy Fee & Profit Calculator', description: etsySeo.description, canonicalRoute: etsySeo.canonicalRoute }),
    buildFaqData(etsyContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <EtsyFeeCalculator />
  </>;
}
