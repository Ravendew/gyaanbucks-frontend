import { DepopFeeCalculator } from '../../../../../src/features/depopFeeCalculator/DepopFeeCalculator.tsx';
import { depopContent, depopSeo } from '../../../../../src/features/depopFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(depopSeo);

export default function DepopFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: depopSeo.title, description: depopSeo.description, canonicalRoute: depopSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Depop Fee Calculator', description: depopSeo.description, canonicalRoute: depopSeo.canonicalRoute }),
    buildFaqData(depopContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <DepopFeeCalculator />
  </>;
}
