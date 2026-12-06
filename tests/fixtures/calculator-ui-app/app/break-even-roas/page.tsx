import {ReturnCalculator} from '../../../../../src/features/returnCalculator/ReturnCalculator.tsx';
import {returnPublication} from '../../../../../src/features/returnCalculator/publication.ts';
import {buildCalculatorMetadata,buildCalculatorWebPageData,buildCalculatorApplicationData,buildFaqData,safeJsonLd} from '../../../../../src/lib/calculatorPublishing/index.ts';
const p=returnPublication('roas');
export const metadata=buildCalculatorMetadata(p.seo);
export default function Page(){const data={name:p.title,description:p.description,canonicalRoute:p.seo.canonicalRoute};return <>{[buildCalculatorWebPageData(data),buildCalculatorApplicationData(data),buildFaqData(p.content.faqs)].map((s,i)=><script key={i} type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(s)}}/> )}<ReturnCalculator kind="roas"/></>;}
