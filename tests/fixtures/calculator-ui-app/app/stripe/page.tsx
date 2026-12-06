import { StripeFeeCalculator } from '../../../../../src/features/stripeFeeCalculator/StripeFeeCalculator.tsx';
import { stripeFeeEducationalContent, stripeFeeSeo } from '../../../../../src/features/stripeFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(stripeFeeSeo);

export default function StripeFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: stripeFeeSeo.title, description: stripeFeeSeo.description, canonicalRoute: stripeFeeSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Stripe Fee Calculator', description: stripeFeeSeo.description, canonicalRoute: stripeFeeSeo.canonicalRoute }),
    buildFaqData(stripeFeeEducationalContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <StripeFeeCalculator />
  </>;
}
