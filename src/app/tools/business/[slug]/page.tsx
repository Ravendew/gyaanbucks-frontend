import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { businessToolsEnabled, businessLaunchEnabled } from '@/config/localBusinessPreview';

// Explicit allowlist; deferred proposals cannot be resolved by this route.
const loaders = {
  'amazon-fba-fee-profit': () => import('@/features/releasePreview/amazon-fba-fee-profit'),
  'break-even-roas': () => import('@/features/releasePreview/break-even-roas'),
  'customer-acquisition-cost': () => import('@/features/releasePreview/customer-acquisition-cost'),
  'customer-lifetime-value': () => import('@/features/releasePreview/customer-lifetime-value'),
  'depop-fee': () => import('@/features/releasePreview/depop-fee'),
  'ebay-seller-fee-profit': () => import('@/features/releasePreview/ebay-seller-fee-profit'),
  'etsy-fee-profit': () => import('@/features/releasePreview/etsy-fee-profit'),
  'influencer-engagement-rate': () => import('@/features/releasePreview/influencer-engagement-rate'),
  'instagram-engagement-rate': () => import('@/features/releasePreview/instagram-engagement-rate'),
  'instagram-money-sponsorship': () => import('@/features/releasePreview/instagram-money-sponsorship'),
  'markup': () => import('@/features/releasePreview/markup'),
  'paypal-goods-services-fee': () => import('@/features/releasePreview/paypal-goods-services-fee'),
  'profit-margin': () => import('@/features/releasePreview/profit-margin'),
  'roi': () => import('@/features/releasePreview/roi'),
  'shopify-profit-margin': () => import('@/features/releasePreview/shopify-profit-margin'),
  'stripe-fee': () => import('@/features/releasePreview/stripe-fee'),
  'tiktok-creator-rewards': () => import('@/features/releasePreview/tiktok-creator-rewards'),
  'tiktok-engagement-rate': () => import('@/features/releasePreview/tiktok-engagement-rate'),
  'youtube-money-rpm-earnings': () => import('@/features/releasePreview/youtube-money-rpm-earnings'),
} as const;
type Props = { params: Promise<{slug:string}> };
async function load(params: Props['params']) {
  if (!businessToolsEnabled) notFound();
  const {slug}=await params;
  if (!Object.prototype.hasOwnProperty.call(loaders,slug)) notFound();
  return loaders[slug as keyof typeof loaders]();
}
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const page=await load(params);
  return {...page.metadata, title: typeof page.metadata.title === 'string' ? {absolute: page.metadata.title} : page.metadata.title, robots:businessLaunchEnabled ? {index:true,follow:true} : {index:false,follow:false,nocache:true}};
}
export default async function BusinessPreviewPage({params}:Props) {
  const {default:Calculator}=await load(params);
  return <Calculator/>;
}
