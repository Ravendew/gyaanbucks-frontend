import { UniversalEngagementCalculator } from '../../../../../src/features/universalEngagementCalculator/UniversalEngagementCalculator.tsx';
import { universalContent, universalSeo } from '../../../../../src/features/universalEngagementCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(universalSeo);

export default function UniversalEngagementFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: universalSeo.title, description: universalSeo.description, canonicalRoute: universalSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Engagement Rate Calculator', description: universalSeo.description, canonicalRoute: universalSeo.canonicalRoute }),
    buildFaqData(universalContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <UniversalEngagementCalculator />
  </>;
}
