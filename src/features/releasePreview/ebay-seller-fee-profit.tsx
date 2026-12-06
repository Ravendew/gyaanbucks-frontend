import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { EbayFeeCalculator } from '@/features/ebayFeeCalculator/EbayFeeCalculator.tsx';
import { ebayContent, ebaySeo } from '@/features/ebayFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(ebaySeo), robots: { index: false, follow: false }};

export default function EbayFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: ebaySeo.title, description: ebaySeo.description, canonicalRoute: ebaySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'eBay Seller Fee & Profit Calculator', description: ebaySeo.description, canonicalRoute: ebaySeo.canonicalRoute }),
    buildFaqData(ebayContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <EbayFeeCalculator  relatedGuides={<RelatedGuides calculatorIds={['ebay-seller-fee-profit']} />} />
  </>;
}
