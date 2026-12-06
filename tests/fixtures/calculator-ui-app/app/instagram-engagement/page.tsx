import { InstagramEngagementCalculator } from '../../../../../src/features/instagramEngagementCalculator/InstagramEngagementCalculator.tsx';
import { instagramContent, instagramSeo } from '../../../../../src/features/instagramEngagementCalculator/publication.ts';
import {
  buildCalculatorApplicationData,
  buildCalculatorMetadata,
  buildCalculatorWebPageData,
  buildFaqData,
  safeJsonLd,
} from '../../../../../src/lib/calculatorPublishing/index.ts';

export const metadata = buildCalculatorMetadata(instagramSeo);

export default function InstagramEngagementFixturePage() {
  const schemas = [
    buildCalculatorWebPageData({ name: instagramSeo.title, description: instagramSeo.description, canonicalRoute: instagramSeo.canonicalRoute }),
    buildCalculatorApplicationData({ name: 'Instagram Engagement Rate Calculator', description: instagramSeo.description, canonicalRoute: instagramSeo.canonicalRoute }),
    buildFaqData(instagramContent.faqs),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
    <InstagramEngagementCalculator />
  </>;
}
