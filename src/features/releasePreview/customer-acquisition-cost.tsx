import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import {CustomerEconomics} from '@/features/customerEconomics/CustomerEconomics.tsx';
import {economicsPublication} from '@/features/customerEconomics/publication.ts';
import {buildCalculatorMetadata,buildCalculatorWebPageData,buildCalculatorApplicationData,buildFaqData,safeJsonLd} from '@/lib/calculatorPublishing/index.ts';
const p=economicsPublication('cac');
export const metadata = {...buildCalculatorMetadata(p.seo), robots: { index: false, follow: false }};
export default function Page(){
  if (!businessToolsEnabled) notFound();const data={name:p.title,description:p.description,canonicalRoute:p.seo.canonicalRoute};return <>{[buildCalculatorWebPageData(data),buildCalculatorApplicationData(data),buildFaqData(p.content.faqs)].map((s,i)=><script key={i} type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(s)}}/> )}<CustomerEconomics kind="cac" relatedGuides={<RelatedGuides calculatorIds={['customer-acquisition-cost']} />} /></>;}
