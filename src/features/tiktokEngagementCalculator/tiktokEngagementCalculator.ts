import {divideAndRound,parseFixedDecimal,powerOfTen} from '../../lib/calculators/index.ts';
export type TikTokEngagementInput={mode:'public'|'insights';posts:string;followers:string;likes:string;comments:string;saves:string;shares:string;reach:string;views:string;target:string};
export const initialTikTokEngagementInput:TikTokEngagementInput={mode:'insights',posts:'10',followers:'10000',likes:'2400',comments:'300',saves:'200',shares:'100',reach:'50000',views:'75000',target:'4'};
const count=(s:string,optional=false):bigint|null=>{if(optional&&s==='')return null;if(!/^\d{1,12}$/.test(s)||BigInt(s)>100000000000n)throw new Error('Enter whole counts from 0 to 100 billion, without separators.');return BigInt(s);};
const decimal=(n:bigint,d:bigint)=>{const v=divideAndRound(n*100n,d);return `${v/100n}.${String(v%100n).padStart(2,'0')}`;};
const percent=(n:bigint,d:bigint|null)=>d===null||d===0n?null:decimal(n*100n,d);
export function calculateTikTokEngagement(input:TikTokEngagementInput){try{
 if(input.mode!=='public'&&input.mode!=='insights')throw new Error('Select a valid data mode.');
 const posts=count(input.posts)!,followers=count(input.followers,true),likes=count(input.likes)!,comments=count(input.comments)!,saves=input.mode==='insights'?count(input.saves)!:0n,shares=count(input.shares)!;
 if(posts===0n)throw new Error('Enter at least one post.');
 const reach=input.mode==='insights'?count(input.reach,true):null,views=count(input.views,true);
 const total=likes+comments+saves+shares, followerBase=followers===null?null:followers*posts;
 const d=parseFixedDecimal(input.target,{maxScale:4});const rate=d.coefficient*powerOfTen(4-d.scale);if(rate<0n||rate>100000000n)throw new Error('Target rate must be between 0 and 10,000%.');
 const required=followerBase===null||followerBase===0n?null:(followerBase*rate+999999n)/1000000n;
 return {kind:'success' as const,value:{total,likes,comments,saves,shares,average:decimal(total,posts),followerRate:percent(total,followerBase),reachRate:percent(total,reach),viewRate:percent(total,views),shareRate:percent(shares,views),viewRequired:views===null||views===0n?null:(views*rate+999999n)/1000000n,required,additional:required===null?null:required>total?required-total:0n}};
 }catch(e){return {kind:'invalid-input' as const,message:e instanceof Error?e.message:'Unable to calculate.'};}}
