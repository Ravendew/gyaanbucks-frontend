import type {BusinessCurrencyCode} from '../../data/calculatorRegistry.ts';
import {parseMoney,parseFixedDecimal,powerOfTen,divideAndRound,moneyFromMinorUnits} from '../../lib/calculators/index.ts';
export type PricingKind='margin'|'markup';
export type PricingInput={currency:BusinessCurrencyCode;mode:'actual'|'target';revenue:string;cost:string;operating:string;other:string;target:string};
export const initialPricingInput:PricingInput={currency:'USD',mode:'actual',revenue:'150',cost:'100',operating:'15',other:'5',target:'40'};
export function calculatePricing(kind:PricingKind,input:PricingInput){try{
 if(!['margin','markup'].includes(kind)||!['actual','target'].includes(input.mode)||!['USD','GBP','EUR','CAD','AUD','INR'].includes(input.currency))throw new Error('Choose a supported calculation and currency.');
 const cash=(s:string)=>{const v=parseMoney(s,input.currency).minorUnits;if(v<0n||v>100000000000n)throw new Error('Enter a non-negative amount up to 1 billion, with at most two decimal places.');return v;};
 const cost=cash(input.cost),operating=kind==='margin'&&input.mode==='actual'?cash(input.operating):0n,other=kind==='margin'&&input.mode==='actual'?cash(input.other):0n;
 const scale=1000000n;let revenue:bigint;
 if(input.mode==='actual') revenue=cash(input.revenue);else{
 const d=parseFixedDecimal(input.target,{maxScale:4});const rate=d.coefficient*powerOfTen(4-d.scale);
 if(rate<0n||rate>(kind==='margin'?scale-1n:100000000n))throw new Error(kind==='margin'?'Target gross margin must be at least zero and below 100%.':'Target markup must be between 0 and 10,000%.');
 if(cost===0n)throw new Error('Target pricing requires a positive cost.');
 const n=kind==='margin'?cost*scale:cost*(scale+rate),den=kind==='margin'?scale-rate:scale;
 revenue=(n+den-1n)/den;
 }
 const gross=revenue-cost,op=gross-operating,net=op-other;
 const percent=(n:bigint,d:bigint)=>{if(d===0n)return null;const q=divideAndRound(n*10000n,d);return `${q<0n?'-':''}${(q<0n?-q:q)/100n}.${((q<0n?-q:q)%100n).toString().padStart(2,'0')}`;};
 const m=(n:bigint)=>moneyFromMinorUnits(input.currency,n);
 return {kind:'success' as const,value:{revenue:m(revenue),cost:m(cost),gross:m(gross),operating:m(operating),other:m(other),op:m(op),net:m(net),margin:percent(gross,revenue),operatingMargin:percent(op,revenue),netMargin:percent(net,revenue),markup:percent(gross,cost)}};
 }catch(e){return {kind:'invalid-input' as const,message:e instanceof Error?e.message:'Unable to calculate.'};}}
