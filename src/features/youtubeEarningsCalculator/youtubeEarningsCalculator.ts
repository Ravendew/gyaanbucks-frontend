import type {BusinessCurrencyCode} from '../../data/calculatorRegistry.ts';
import {parseMoney,parseFixedDecimal,divideAndRound,powerOfTen,moneyFromMinorUnits,moneyMetric,successfulCalculation,defaultFinancialPrecision,type CalculationResult,type Money} from '../../lib/calculators/index.ts';
export const youtubeCurrencies=['USD','GBP','EUR','CAD','AUD','INR'] as const;
export type YoutubeInput={currency:BusinessCurrencyCode;mode:'rpm'|'net-cpm';longViews:string;longRpm:string;shortViews:string;shortRpm:string;monetizedPlaybacks:string;adImpressions:string;netCpm:string;sponsorship:string;affiliate:string;expenses:string;sensitivity:string;target:string;observedViews:string;observedRevenue:string};
export const initialYoutubeInput:YoutubeInput={currency:'USD',mode:'rpm',longViews:'100000',longRpm:'4',shortViews:'1000000',shortRpm:'0.05',monetizedPlaybacks:'50000',adImpressions:'75000',netCpm:'6',sponsorship:'200',affiliate:'50',expenses:'100',sensitivity:'25',target:'1000',observedViews:'100000',observedRevenue:'400'};
export type YoutubeValue={long:Money;shorts:Money;platform:Money;external:Money;revenue:Money;expenses:Money;profit:Money;daily:Money;annual:Money;annualRevenue:Money;low:Money;high:Money;longImpliedRpm:string;observedRpm:string;targetLong:bigint|null;targetShort:bigint|null;monetizedShare:string|null};
export function calculateYoutube(input:YoutubeInput):CalculationResult<YoutubeValue>{try{
 if(!youtubeCurrencies.includes(input.currency)||!['rpm','net-cpm'].includes(input.mode))throw new Error('Select a supported currency and calculation mode.');
 const m=(n:bigint)=>moneyFromMinorUnits(input.currency,n),max=100000000000n;
 const count=(s:string)=>{if(!/^\d{1,12}$/.test(s)||BigInt(s)>max)throw new Error('Enter a whole view or impression count from 0 to 100 billion.');return BigInt(s);};
 const cents=(s:string)=>{const x=parseMoney(s,input.currency).minorUnits;if(x<0n||x>max)throw new Error('Enter a non-negative money amount within range.');return x;};
 // RPM/CPM is entered in major units, with up to four decimal places. Scale to 1/10000 major unit.
 const rate=(s:string)=>{const d=parseFixedDecimal(s,{maxScale:4});const x=d.coefficient*powerOfTen(4-d.scale);if(x<0n||x>100000000n)throw new Error('Enter a non-negative rate up to 10,000 with at most four decimal places.');return x;};
 const views=count(input.longViews),shortViews=count(input.shortViews),shortRate=rate(input.shortRpm),longRate=input.mode==='rpm'?rate(input.longRpm):0n;
 const denom=100000n; // views × rate / 1000, expressed in minor units
 const sponsor=cents(input.sponsorship),affiliate=cents(input.affiliate),expenses=cents(input.expenses),target=cents(input.target);
 const sens=rate(input.sensitivity);if(sens>1000000n)throw new Error('Sensitivity must be between 0 and 100%.');
 const sensDenom=1000000n;
 let plays=0n,impressions=0n,netCpm=0n;
 if(input.mode==='net-cpm'){plays=count(input.monetizedPlaybacks);impressions=count(input.adImpressions);netCpm=rate(input.netCpm);if(plays>views||impressions<plays||(plays===0n&&impressions>0n))throw new Error('Monetized playbacks must not exceed total views, and ad impressions must match a valid playback scenario.');}
 const longRaw=input.mode==='rpm'?views*longRate*100n:impressions*netCpm*55n;
 const shortRaw=shortViews*shortRate*100n;
 const baseDen=denom*100n;
 const scenario=(multiplier:bigint)=>divideAndRound(longRaw*multiplier,baseDen*sensDenom)+divideAndRound(shortRaw*multiplier,baseDen*sensDenom)+sponsor+affiliate-expenses;
 const long=divideAndRound(longRaw,baseDen),shorts=divideAndRound(shortRaw,baseDen),platform=long+shorts,external=sponsor+affiliate,revenue=platform+external,profit=revenue-expenses;
 const rpmText=(amount:bigint,v:bigint)=>{if(v===0n)return 'Unavailable';const x=divideAndRound(amount*100000n,v);return `${x/10000n}.${String(x%10000n).padStart(4,'0')} ${input.currency}`;};
 const observedViews=count(input.observedViews),observedRevenue=cents(input.observedRevenue);if(observedViews===0n&&observedRevenue>0n)throw new Error('Historical revenue requires a positive matching view count.');
 // Minimum whole views that round to the required minor-unit revenue; other format and external income held fixed.
 const required=(need:bigint,r:bigint)=>{if(need<=0n)return 0n;if(r===0n)return null;const a=(2n*need-1n)*denom,b=2n*r;const v=(a+b-1n)/b;return v>max?null:v;};
 const value:YoutubeValue={long:m(long),shorts:m(shorts),platform:m(platform),external:m(external),revenue:m(revenue),expenses:m(expenses),profit:m(profit),daily:m(divideAndRound(profit,30n)),annual:m(profit*12n),annualRevenue:m(revenue*12n),low:m(scenario(sensDenom-sens)),high:m(scenario(sensDenom+sens)),longImpliedRpm:rpmText(long,views),observedRpm:rpmText(observedRevenue,observedViews),targetLong:input.mode==='rpm'?required(target+expenses-external-shorts,longRate):null,targetShort:required(target+expenses-external-long,shortRate),monetizedShare:input.mode==='net-cpm'&&views>0n?`${divideAndRound(plays*10000n,views)/100n}.${String(divideAndRound(plays*10000n,views)%100n).padStart(2,'0')}%`:null};
 return successfulCalculation({status:'estimate',value,primary:moneyMetric('profit','Monthly earnings after entered expenses',value.profit),secondary:[moneyMetric('revenue','Monthly creator revenue',value.revenue),moneyMetric('platform','YouTube revenue',value.platform)],breakdown:[moneyMetric('long','Long-form revenue',value.long),moneyMetric('shorts','Shorts revenue',value.shorts)],methodologyId:input.mode==='rpm'?'youtube-rpm-scenario-v1':'youtube-net-ad-cpm-scenario-v1',assumptions:['All inputs use one currency and one representative 30-day month. Annual projection repeats 12 months.','RPM is creator-side revenue; external income must not already be in RPM.'],warnings:['Conditional estimates, not payout or eligibility verification. Excludes taxes and FX.'],precision:defaultFinancialPrecision});
 }catch(error){return {kind:'invalid-input',issues:[{code:'invalid-number',message:error instanceof Error?error.message:'Unable to calculate.'}]};}}
