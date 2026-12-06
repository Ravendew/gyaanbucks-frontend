import type {BusinessCurrencyCode} from '../../data/calculatorRegistry.ts';
import {parseMoney,parseFixedDecimal,powerOfTen,divideAndRound,moneyFromMinorUnits} from '../../lib/calculators/index.ts';
export type Kind='clv'|'cac';
export type Inputs={currency:BusinessCurrencyCode;mode:'orders'|'subscription';aov:string;frequency:string;life:string;monthly:string;churn:string;margin:string;cac:string;ratio:string;ads:string;marketing:string;sales:string;other:string;customers:string;paidCustomers:string;ltv:string;monthlyProfit:string;targetCustomers:string;targetCac:string};
export const defaults=():Inputs=>({currency:'USD',mode:'orders',aov:'100',frequency:'4',life:'3',monthly:'50',churn:'5',margin:'40',cac:'80',ratio:'3',ads:'3000',marketing:'2000',sales:'2000',other:'1000',customers:'100',paidCustomers:'40',ltv:'480',monthlyProfit:'13.33',targetCustomers:'150',targetCac:'80'});
const S=10000n,P=100n*S;
export function calculateEconomics(kind:Kind,i:Inputs){try{
 if(!['USD','GBP','EUR','CAD','AUD','INR'].includes(i.currency))throw Error('Unsupported currency.');
 const cash=(s:string)=>{const v=parseMoney(s,i.currency).minorUnits;if(v<0n||v>100000000000n)throw Error('Use non-negative amounts up to one billion.');return v;};
 const dec=(s:string,max:bigint)=>{const d=parseFixedDecimal(s,{maxScale:4});const v=d.coefficient*powerOfTen(4-d.scale);if(v<0n||v>max)throw Error('Number outside supported range.');return v;};
 const count=(s:string)=>{if(!/^\d{1,10}$/.test(s)||BigInt(s)>1000000000n)throw Error('Enter a whole customer count from zero to one billion.');return BigInt(s);};
 const money=(v:bigint)=>moneyFromMinorUnits(i.currency,v);
 const ratio=(n:bigint,d:bigint)=>{if(!d)return null;const q=divideAndRound(n*100n,d);return `${q/100n}.${(q%100n).toString().padStart(2,'0')}`;};
 if(kind==='clv'){
 const margin=dec(i.margin,P),cac=cash(i.cac),target=dec(i.ratio,100000000n);if(!target)throw Error('Target ratio must be positive.');
 let rn:bigint,rd:bigint, mn:bigint,md:bigint;
 if(i.mode==='orders'){const a=cash(i.aov),f=dec(i.frequency,100000000n),l=dec(i.life,1000000n);rn=a*f*l;rd=S*S;mn=a*f;md=S*12n;}
 else if(i.mode==='subscription'){const monthly=cash(i.monthly),churn=dec(i.churn,P);if(!churn)throw Error('Positive monthly churn required for finite subscription LTV.');rn=monthly*P;rd=churn;mn=monthly;md=1n;}else throw Error('Unsupported model.');
 const gn=rn*margin,gd=rd*P;
 return {kind:'success' as const,value:{type:'clv' as const,revenue:money(divideAndRound(rn,rd)),gross:money(divideAndRound(gn,gd)),monthlyGross:money(divideAndRound(mn*margin,md*P)),ltvCac:ratio(gn,gd*cac),maxCac:money(gn*S/(gd*target)),payback:ratio(cac*md*P,mn*margin)}};
 }
 if(kind!=='cac')throw Error('Unsupported calculation.');
 const ads=cash(i.ads),total=ads+cash(i.marketing)+cash(i.sales)+cash(i.other),customers=count(i.customers),paid=count(i.paidCustomers),ltv=cash(i.ltv),monthly=cash(i.monthlyProfit),target=count(i.targetCustomers),targetCac=cash(i.targetCac);
 if(paid>customers)throw Error('Paid customers cannot exceed total new customers.');
 return {kind:'success' as const,value:{type:'cac' as const,total:money(total),blended:customers?money(divideAndRound(total,customers)):null,paid:paid?money(divideAndRound(ads,paid)):null,ltvCac:customers?ratio(ltv*customers,total):null,payback:customers?ratio(total,customers*monthly):null,budget:money(target*targetCac),customersAtTarget:targetCac?String(total/targetCac):null}};
 }catch(e){return {kind:'invalid-input' as const,message:e instanceof Error?e.message:'Unable to calculate.'};}}
