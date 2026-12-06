import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { ShopifyProfitCalculator } from '@/features/shopifyProfitCalculator/ShopifyProfitCalculator.tsx';
import { shopifyContent, shopifySeo } from '@/features/shopifyProfitCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(shopifySeo), robots: { index: false, follow: false }};

export default function ShopifyFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: shopifySeo.title, description: shopifySeo.description, canonicalRoute: shopifySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Shopify Profit Margin Calculator', description: shopifySeo.description, canonicalRoute: shopifySeo.canonicalRoute }),
    buildFaqData(shopifyContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <ShopifyProfitCalculator  relatedGuides={<RelatedGuides calculatorIds={['shopify-profit-margin']} />} />
  </>;
}
