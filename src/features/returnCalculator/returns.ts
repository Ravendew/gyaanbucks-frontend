import type {BusinessCurrencyCode} from '../../data/calculatorRegistry.ts';
import {parseMoney,parseFixedDecimal,powerOfTen,divideAndRound,moneyFromMinorUnits} from '../../lib/calculators/index.ts';
export type ReturnKind='roi'|'roas';
export type ReturnInput={currency:BusinessCurrencyCode;cost:string;revenue:string;extra:string;years:string;margin:string;target:string};
export const defaults=(kind:ReturnKind):ReturnInput=>({currency:'USD',cost:kind==='roi'?'1000':'500',revenue:kind==='roi'?'1500':'2000',extra:kind==='roi'?'100':'100',years:'2',margin:'40',target:'200'});
export function calculateReturn(kind:ReturnKind,input:ReturnInput){try{
 if(!['roi','roas'].includes(kind)||!['USD','GBP','EUR','CAD','AUD','INR'].includes(input.currency))throw new Error('Unsupported calculation or currency.');
 const cash=(s:string)=>{const n=parseMoney(s,input.currency).minorUnits;if(n<0n||n>100000000000n)throw new Error('Use non-negative amounts up to 1 billion.');return n;};
 const decimal=(s:string,max:bigint)=>{const d=parseFixedDecimal(s,{maxScale:4});const n=d.coefficient*powerOfTen(4-d.scale);if(n<0n||n>max)throw new Error('Percentage or duration outside supported range.');return n;};
 const cost=cash(input.cost),revenue=cash(input.revenue),extra=cash(input.extra),target=cash(input.target),m=(n:bigint)=>moneyFromMinorUnits(input.currency,n);
 const ratio=(n:bigint,d:bigint,scale=10000n)=>{if(d===0n)return null;const q=divideAndRound(n*scale,d);const a=q<0n?-q:q;return `${q<0n?'-':''}${a/100n}.${(a%100n).toString().padStart(2,'0')}`;};
 const ceil=(n:bigint,d:bigint)=>(n+d-1n)/d;
 if(kind==='roi'){
 const years=decimal(input.years,1000000n);if(years<100n)throw new Error('Duration must be between 0.01 and 100 years.');
 const invested=cost+extra,profit=revenue-invested;
 const annual=invested===0n?null:(Math.pow(Number(revenue)/Number(invested),10000/Number(years))-1)*100;
 return {kind:'success' as const,value:{type:'roi' as const,invested:m(invested),revenue:m(revenue),profit:m(profit),roi:ratio(profit,invested),annualized:annual!==null&&Number.isFinite(annual)&&Math.abs(annual)<1e15?annual.toFixed(2):null,requiredRevenue:m(invested+target)}};
 }
 const scale=1000000n,margin=decimal(input.margin,scale),contribution=divideAndRound(revenue*margin,scale),profit=contribution-cost-extra;
 // Reverse targets use the unrounded contribution, conservatively rounded upward to a cent.
 const required=margin>0n?ceil((cost+extra+target)*scale,margin):null;
 const breakEven=margin>0n?ceil((cost+extra)*scale,margin):null;
 const available=revenue*margin-(extra+target)*scale;
 const maxSpend=available>=0n?available/scale:null;
 return {kind:'success' as const,value:{type:'roas' as const,revenue:m(revenue),spend:m(cost),contribution:m(contribution),profit:m(profit),roas:ratio(revenue,cost,100n),roasPercent:ratio(revenue,cost),breakEvenRoas:breakEven===null?null:ratio(breakEven,cost,100n),breakEvenRevenue:breakEven===null?null:m(breakEven),requiredRevenue:required===null?null:m(required),maxSpend:maxSpend===null?null:m(maxSpend),marginOnlyRoas:margin===0n?null:ratio(scale,margin,100n)}};
 }catch(e){return {kind:'invalid-input' as const,message:e instanceof Error?e.message:'Unable to calculate.'};}}
