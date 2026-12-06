import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import {PricingCalculator} from '@/features/profitPricingCalculator/PricingCalculator.tsx';
import {pricingPublication} from '@/features/profitPricingCalculator/publication.ts';
import {buildCalculatorMetadata,buildCalculatorWebPageData,buildCalculatorApplicationData,buildFaqData,safeJsonLd} from '@/lib/calculatorPublishing/index.ts';
const p=pricingPublication('margin');
export const metadata = {...buildCalculatorMetadata(p.seo), robots: { index: false, follow: false }};
export default function Page(){
  if (!businessToolsEnabled) notFound();const data={name:p.title,description:p.description,canonicalRoute:p.seo.canonicalRoute};return <>{[buildCalculatorWebPageData(data),buildCalculatorApplicationData(data),buildFaqData(p.content.faqs)].map((s,i)=><script key={i} type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(s)}}/> )}<PricingCalculator kind="margin" relatedGuides={<RelatedGuides calculatorIds={['profit-margin']} />} /></>;}
