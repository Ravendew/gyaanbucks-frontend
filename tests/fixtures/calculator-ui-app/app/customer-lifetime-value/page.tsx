import Link from 'next/link';
import {CustomerEconomics} from '../../../../../src/features/customerEconomics/CustomerEconomics.tsx';
import {economicsPublication} from '../../../../../src/features/customerEconomics/publication.ts';
import {buildCalculatorMetadata,buildCalculatorWebPageData,buildCalculatorApplicationData,buildFaqData,safeJsonLd} from '../../../../../src/lib/calculatorPublishing/index.ts';
const p=economicsPublication('clv');
export const metadata=buildCalculatorMetadata(p.seo);
export default function Page(){const data={name:p.title,description:p.description,canonicalRoute:p.seo.canonicalRoute};return <>{[buildCalculatorWebPageData(data),buildCalculatorApplicationData(data),buildFaqData(p.content.faqs)].map((s,i)=><script key={i} type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(s)}}/> )}<CustomerEconomics kind="clv"/><nav aria-label="Related preview calculator"><Link href="/customer-acquisition-cost">Customer Acquisition Cost Calculator</Link></nav></>;}
