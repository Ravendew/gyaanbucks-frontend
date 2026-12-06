import { InstagramMoneyCalculator } from '../../../../../src/features/instagramMoneyCalculator/InstagramMoneyCalculator.tsx';
import { instagramMoneyContent, instagramMoneySeo } from '../../../../../src/features/instagramMoneyCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(instagramMoneySeo);

export default function InstagramMoneyCalculatorFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: instagramMoneySeo.title, description: instagramMoneySeo.description, canonicalRoute: instagramMoneySeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Instagram Money & Sponsorship Calculator', description: instagramMoneySeo.description, canonicalRoute: instagramMoneySeo.canonicalRoute }),
    buildFaqData(instagramMoneyContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <InstagramMoneyCalculator />
  </>;
}
