import { ShopifyProfitCalculator } from '../../../../../src/features/shopifyProfitCalculator/ShopifyProfitCalculator.tsx';
import { shopifyContent, shopifySeo } from '../../../../../src/features/shopifyProfitCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(shopifySeo);

export default function ShopifyFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: shopifySeo.title, description: shopifySeo.description, canonicalRoute: shopifySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Shopify Profit Margin Calculator', description: shopifySeo.description, canonicalRoute: shopifySeo.canonicalRoute }),
    buildFaqData(shopifyContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <ShopifyProfitCalculator />
  </>;
}
