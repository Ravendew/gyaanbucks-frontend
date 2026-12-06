import { publishedCalculators } from '@/data/calculatorRegistry';
import { proposedBusinessCalculators } from '@/data/businessCalculatorPlan';

export const cmsCalculatorOptions = [
  ...publishedCalculators.map(item=>({id:item.id,name:item.title,route:item.route})),
  ...proposedBusinessCalculators.filter(item=>item.implementationStatus==='implemented'&&!publishedCalculators.some(active=>active.id===item.id)).map(item=>({id:item.id,name:`${item.title} (release preview)`})),
];

