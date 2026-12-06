import { EbayFeeCalculator } from '../../../../../src/features/ebayFeeCalculator/EbayFeeCalculator.tsx';
import { ebayContent, ebaySeo } from '../../../../../src/features/ebayFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(ebaySeo);

export default function EbayFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: ebaySeo.title, description: ebaySeo.description, canonicalRoute: ebaySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'eBay Seller Fee & Profit Calculator', description: ebaySeo.description, canonicalRoute: ebaySeo.canonicalRoute }),
    buildFaqData(ebayContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <EbayFeeCalculator />
  </>;
}
