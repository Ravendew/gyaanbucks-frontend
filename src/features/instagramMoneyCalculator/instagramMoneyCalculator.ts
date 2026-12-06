import type {BusinessCurrencyCode} from '../../data/calculatorRegistry.ts';
import {parseMoney,parseFixedDecimal,powerOfTen,divideAndRound,moneyFromMinorUnits, type Money} from '../../lib/calculators/index.ts';
export type InstagramMoneyInput={currency:BusinessCurrencyCode;mode:'flat'|'cpm'|'cpe';views:string;interactions:string;rate:string;deals:string;production:string;rights:string;agency:string;affiliate:string;other:string;overhead:string;target:string};
export const initialInstagramMoneyInput:InstagramMoneyInput={currency:'USD',mode:'cpm',views:'50000',interactions:'2500',rate:'20',deals:'4',production:'150',rights:'100',agency:'10',affiliate:'200',other:'0',overhead:'100',target:'4000'};
export function calculateInstagramMoney(input:InstagramMoneyInput){try{
 if(!['USD','GBP','EUR','CAD','AUD','INR'].includes(input.currency)||!['flat','cpm','cpe'].includes(input.mode))throw new Error('Choose a supported currency and pricing model.');
 const m=(n:bigint):Money=>moneyFromMinorUnits(input.currency,n);
 const cash=(s:string)=>{const x=parseMoney(s,input.currency).minorUnits;if(x<0n||x>100000000000n)throw new Error('Enter a non-negative amount within range.');return x;};
 const count=(s:string)=>{if(!/^\d{1,12}$/.test(s)||BigInt(s)>100000000000n)throw new Error('Enter a whole count from zero to 100 billion.');return BigInt(s);};
 const deals=count(input.deals);if(deals>100000n)throw new Error('Enter at most 100,000 monthly deals.');
 const d=parseFixedDecimal(input.rate,{maxScale:4}),rate=d.coefficient*powerOfTen(4-d.scale);if(rate<0n||rate>10000000000n)throw new Error('Enter a non-negative rate within range, with up to four decimals.');
 const a=parseFixedDecimal(input.agency,{maxScale:4}),agency=a.coefficient*powerOfTen(4-a.scale);if(agency<0n||agency>1000000n)throw new Error('Agency commission must be from 0 to 100%.');
 const views=input.mode==='cpm'?count(input.views):0n,interactions=input.mode==='cpe'?count(input.interactions):0n;
 const base=divideAndRound(rate*(input.mode==='flat'?1n:input.mode==='cpm'?views:interactions),input.mode==='cpm'?100000n:100n);
 const rights=cash(input.rights),production=cash(input.production),affiliate=cash(input.affiliate),other=cash(input.other),overhead=cash(input.overhead),target=cash(input.target);
 const quote=base+rights,commission=divideAndRound(quote*agency,1000000n),contribution=quote-commission-production;
 const sponsor=quote*deals,revenue=sponsor+affiliate+other,expenses=(production+commission)*deals+overhead,profit=revenue-expenses;
 const need=target+overhead-affiliate-other, required=need<=0n?0n:contribution<=0n?null:(need+contribution-1n)/contribution;
 return {kind:'success' as const,value:{base:m(base),quote:m(quote),commission:m(commission),contribution:m(contribution),sponsor:m(sponsor),affiliate:m(affiliate),other:m(other),revenue:m(revenue),expenses:m(expenses),profit:m(profit),annual:m(profit*12n),required,monthlyCommission:m(commission*deals),monthlyProduction:m(production*deals),overhead:m(overhead)}};
 }catch(e){return {kind:'invalid-input' as const,message:e instanceof Error?e.message:'Unable to calculate.'};}}
