import { verifiedPlatformFeeRuleSets } from '../../data/platformFeeRules.ts';
import { ebayRates, type EbayTier } from '../../data/ebayFeeRules.ts';
import { lookupPlatformFeeRule, parseMoney, parseFixedDecimal, divideAndRound, moneyFromMinorUnits, moneyMetric, successfulCalculation, defaultFinancialPrecision, type CalculationResult, type Money } from '../../lib/calculators/index.ts';
export type EbayInput = { tier:EbayTier; category:string; price:string; shipping:string; tax:string; productCost:string; shippingCost:string; otherCost:string; adRate:string; international:'no'|'yes'; monthlyOrders:string };
export const initialEbayInput:EbayInput={tier:'standard',category:'general',price:'100',shipping:'0',tax:'0',productCost:'50',shippingCost:'5',otherCost:'0',adRate:'0',international:'no',monthlyOrders:'100'};
export const ebayCategories=(tier:EbayTier)=>ebayRates.filter(r=>r.tier===tier).map(r=>({value:r.category,label:r.label}));
const max=99_999_999n;
const money=(n:bigint)=>moneyFromMinorUnits('USD',n);
const cents=(raw:string)=>{const n=parseMoney(raw,'USD').minorUnits;if(n<0n||n>max)throw new RangeError('Amounts must be between $0 and $999,999.99.');return n;};
const rate=(raw:string)=>{const d=parseFixedDecimal(raw,{maxScale:2});return d.coefficient*10n**BigInt(2-d.scale);};
export type EbayValue={revenue:Money;feeBase:Money;buyerTax:Money;finalValue:Money;orderFee:Money;internationalFee:Money;adFee:Money;fees:Money;net:Money;costs:Money;profit:Money;margin:string;breakEven:Money|null;monthly:{revenue:Money;fees:Money;profit:Money};annual:{revenue:Money;fees:Money;profit:Money};ruleVersion:string;rateLabel:string};
export function calculateEbay(input:EbayInput,date=new Date().toISOString().slice(0,10)):CalculationResult<EbayValue>{
 try{
  if(!['no','yes'].includes(input.international))throw new TypeError('Select a valid international fee option.');
  const lookup=lookupPlatformFeeRule({platformId:'ebay',market:'US',currency:'USD',transactionType:input.category,sellerOrAccountTier:input.tier,effectiveDate:date},verifiedPlatformFeeRuleSets);
  if(lookup.kind!=='found')return {kind:'missing-verified-rules',issues:lookup.issues};
  const record=lookup.rule; const tiers=record.components.find(c=>c.kind==='tiered');
  if(!tiers||tiers.tiers.length!==2||!tiers.tiers[0].upTo||!tiers.tiers[0].percentageRate||!tiers.tiers[1].percentageRate)throw new Error('Unsupported fee schedule.');
  const boundary=cents(tiers.tiers[0].upTo), firstRate=rate(tiers.tiers[0].percentageRate), upperRate=rate(tiers.tiers[1].percentageRate);
  const conditional=(name:string)=>record.components.find(c=>c.kind==='conditional'&&c.condition===name);
  const low=conditional('order-total-at-most-10'),high=conditional('order-total-over-10'),intl=conditional('international-fee-applies');
  const a=low?.kind==='conditional'?low.components[0]:null,b=high?.kind==='conditional'?high.components[0]:null,c=intl?.kind==='conditional'?intl.components[0]:null;
  if(a?.kind!=='fixed'||b?.kind!=='fixed'||c?.kind!=='percentage')throw new Error('Incomplete fee schedule.');
  const lowFee=cents(a.amount), highFee=cents(b.amount), internationalRate=input.international==='yes'?rate(c.ratePercent):0n;
  const price=cents(input.price),shipping=cents(input.shipping),tax=cents(input.tax),costs=cents(input.productCost)+cents(input.shippingCost)+cents(input.otherCost),ad=rate(input.adRate);
  if(price===0n||ad<0n||ad>3000n)throw new RangeError('Enter a positive sale price and advertising rate from 0 to 30%.');
  if(!/^\d{1,7}$/.test(input.monthlyOrders)||BigInt(input.monthlyOrders)>1000000n)throw new RangeError('Monthly orders must be a whole number from 0 to 1,000,000.');
  const count=BigInt(input.monthlyOrders);
  if(firstRate<0n||upperRate<0n||internationalRate<0n||firstRate+internationalRate+ad>5000n||upperRate+internationalRate+ad>5000n)throw new RangeError('Unsupported combined percentage rate for bounded break-even calculation.');
  const raw=(p:bigint)=>{const base=p+shipping+tax;const lower=base<boundary?base:boundary;return {base,percentNumerator:lower*firstRate+(base-lower)*upperRate,order:base<=1000n?lowFee:highFee,internationalNumerator:base*internationalRate,adNumerator:base*ad};};
  const evaluate=(p:bigint)=>{const r=raw(p);const f=divideAndRound(r.percentNumerator,10000n),i=divideAndRound(r.internationalNumerator,10000n),d=divideAndRound(r.adNumerator,10000n);const fees=f+r.order+i+d;return {...r,f,i,d,fees,profit:p+shipping-fees-costs};};
  // Within either order-fee interval, unrounded profit is strictly increasing.
  // Three rounded components can differ from their sum by at most 1.5 cents.
  // Find the earliest possible qualifying cent, then exhaustively verify the narrow window.
  const unrounded=(p:bigint)=>{const r=raw(p);return (p+shipping-costs-r.order)*10000n-r.percentNumerator-r.internationalNumerator-r.adNumerator;};
  let breakEven:bigint|null=null;
  const split=1000n-shipping-tax;
  const intervals:[[bigint,bigint],[bigint,bigint]]=[[1n,split<max?split:max],[split+1n>1n?split+1n:1n,max]];
  for(const [start,end] of intervals){if(start>end||unrounded(end)<-15000n)continue;let lo=start,hi=end;while(lo<hi){const mid=(lo+hi)/2n;if(unrounded(mid)>=-15000n)hi=mid;else lo=mid+1n;}for(let p=lo;p<=end&&p<=lo+32n;p++){if(evaluate(p).profit>=0n){breakEven=p;break;}}if(breakEven!==null)break;}
  const e=evaluate(price),revenue=price+shipping,net=revenue-e.fees;
  const margin=divideAndRound(e.profit*10000n,revenue);const marginText=`${margin<0n?'-':''}${(margin<0n?-margin:margin)/100n}.${String((margin<0n?-margin:margin)%100n).padStart(2,'0')}%`;
  const projection=(n:bigint)=>({revenue:money(revenue*n),fees:money(e.fees*n),profit:money(e.profit*n)});
  const value:EbayValue={revenue:money(revenue),feeBase:money(e.base),buyerTax:money(tax),finalValue:money(e.f),orderFee:money(e.order),internationalFee:money(e.i),adFee:money(e.d),fees:money(e.fees),net:money(net),costs:money(costs),profit:money(e.profit),margin:marginText,breakEven:breakEven===null?null:money(breakEven),monthly:projection(count),annual:projection(count*12n),ruleVersion:record.ruleVersion,rateLabel:`${tiers.tiers[0].percentageRate}% up to $${tiers.tiers[0].upTo}; ${tiers.tiers[1].percentageRate}% above`};
  return successfulCalculation({status:'estimate',value,primary:moneyMetric('profit','Profit after entered costs',value.profit),secondary:[moneyMetric('net','Net proceeds',value.net)],breakdown:[moneyMetric('fees','Modeled fees',value.fees)],methodologyId:'ebay-us-single-item-v1',assumptions:['Fixed buyer tax and shipping for break-even; identical orders for projections.'],warnings:['Estimated fees; excludes unsupported charges.'],precision:defaultFinancialPrecision});
 }catch(error){return {kind:'invalid-input',issues:[{code:'invalid-number',message:error instanceof Error?error.message:'Unable to calculate.'}]};}
}
