import { notFound } from 'next/navigation';
import { businessToolsEnabled } from '@/config/localBusinessPreview';
import RelatedGuides from '@/components/cms/RelatedGuides';
import {ReturnCalculator} from '@/features/returnCalculator/ReturnCalculator.tsx';
import {returnPublication} from '@/features/returnCalculator/publication.ts';
import {buildCalculatorMetadata,buildCalculatorWebPageData,buildCalculatorApplicationData,buildFaqData,safeJsonLd} from '@/lib/calculatorPublishing/index.ts';
const p=returnPublication('roas');
export const metadata = {...buildCalculatorMetadata(p.seo), robots: { index: false, follow: false }};
export default function Page(){
  if (!businessToolsEnabled) notFound();const data={name:p.title,description:p.description,canonicalRoute:p.seo.canonicalRoute};return <>{[buildCalculatorWebPageData(data),buildCalculatorApplicationData(data),buildFaqData(p.content.faqs)].map((s,i)=><script key={i} type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(s)}}/> )}<ReturnCalculator kind="roas" relatedGuides={<RelatedGuides calculatorIds={['break-even-roas']} />} /></>;}
