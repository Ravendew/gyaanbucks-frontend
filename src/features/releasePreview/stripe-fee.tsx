import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { StripeFeeCalculator } from '@/features/stripeFeeCalculator/StripeFeeCalculator.tsx';
import { stripeFeeEducationalContent, stripeFeeSeo } from '@/features/stripeFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(stripeFeeSeo), robots: { index: false, follow: false }};

export default function StripeFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: stripeFeeSeo.title, description: stripeFeeSeo.description, canonicalRoute: stripeFeeSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Stripe Fee Calculator', description: stripeFeeSeo.description, canonicalRoute: stripeFeeSeo.canonicalRoute }),
    buildFaqData(stripeFeeEducationalContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <StripeFeeCalculator  relatedGuides={<RelatedGuides calculatorIds={['stripe-fee']} />} />
  </>;
}
