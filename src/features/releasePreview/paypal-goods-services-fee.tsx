import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { PayPalFeeCalculator } from '@/features/paypalFeeCalculator/PayPalFeeCalculator.tsx';
import { paypalFeeEducationalContent, paypalFeeSeo } from '@/features/paypalFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(paypalFeeSeo), robots: { index: false, follow: false }};

export default function PayPalFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: paypalFeeSeo.title, description: paypalFeeSeo.description, canonicalRoute: paypalFeeSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'PayPal Goods & Services Fee Calculator', description: paypalFeeSeo.description, canonicalRoute: paypalFeeSeo.canonicalRoute }),
    buildFaqData(paypalFeeEducationalContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <PayPalFeeCalculator  relatedGuides={<RelatedGuides calculatorIds={['paypal-goods-services-fee']} />} />
  </>;
}
