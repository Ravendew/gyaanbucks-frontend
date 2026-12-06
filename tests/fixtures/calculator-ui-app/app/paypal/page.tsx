import { PayPalFeeCalculator } from '../../../../../src/features/paypalFeeCalculator/PayPalFeeCalculator.tsx';
import { paypalFeeEducationalContent, paypalFeeSeo } from '../../../../../src/features/paypalFeeCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(paypalFeeSeo);

export default function PayPalFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: paypalFeeSeo.title, description: paypalFeeSeo.description, canonicalRoute: paypalFeeSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'PayPal Goods & Services Fee Calculator', description: paypalFeeSeo.description, canonicalRoute: paypalFeeSeo.canonicalRoute }),
    buildFaqData(paypalFeeEducationalContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <PayPalFeeCalculator />
  </>;
}
