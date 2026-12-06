import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import { InstagramMoneyCalculator } from '@/features/instagramMoneyCalculator/InstagramMoneyCalculator.tsx';
import { instagramMoneyContent, instagramMoneySeo } from '@/features/instagramMoneyCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '@/lib/calculatorPublishing/index.ts';

export const metadata = {...buildCalculatorMetadata(instagramMoneySeo), robots: { index: false, follow: false }};

export default function InstagramMoneyCalculatorFixturePage() {
  if (!businessToolsEnabled) notFound();
  const schemas = [
    buildCalculatorWebPageData({ name: instagramMoneySeo.title, description: instagramMoneySeo.description, canonicalRoute: instagramMoneySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Instagram Money & Sponsorship Calculator', description: instagramMoneySeo.description, canonicalRoute: instagramMoneySeo.canonicalRoute }),
    buildFaqData(instagramMoneyContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <InstagramMoneyCalculator  relatedGuides={<RelatedGuides calculatorIds={['instagram-money-sponsorship']} />} />
  </>;
}
