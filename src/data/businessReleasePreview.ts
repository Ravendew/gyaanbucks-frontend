import { proposedBusinessCalculators } from './businessCalculatorPlan.ts';

export const businessReleasePreviewRoutes = {
  'stripe-fee':'/stripe','paypal-goods-services-fee':'/paypal','ebay-seller-fee-profit':'/ebay','etsy-fee-profit':'/etsy','shopify-profit-margin':'/shopify','depop-fee':'/depop','amazon-fba-fee-profit':'/amazon-fba',
  'youtube-money-rpm-earnings':'/youtube','tiktok-creator-rewards':'/tiktok','instagram-engagement-rate':'/instagram-engagement','influencer-engagement-rate':'/engagement-rate','tiktok-engagement-rate':'/tiktok-engagement','instagram-money-sponsorship':'/instagram-money',
  'profit-margin':'/profit-margin','markup':'/markup','roi':'/roi','break-even-roas':'/break-even-roas','customer-lifetime-value':'/customer-lifetime-value','customer-acquisition-cost':'/customer-acquisition-cost',
} as const;

export const businessCalculatorRelationships: Record<keyof typeof businessReleasePreviewRoutes, readonly string[]> = {
  'stripe-fee':['paypal-goods-services-fee','shopify-profit-margin','profit-margin'],
  'paypal-goods-services-fee':['stripe-fee','ebay-seller-fee-profit','etsy-fee-profit'],
  'ebay-seller-fee-profit':['etsy-fee-profit','depop-fee','amazon-fba-fee-profit'],
  'etsy-fee-profit':['shopify-profit-margin','profit-margin','markup'],
  'shopify-profit-margin':['profit-margin','markup','break-even-roas'],
  'depop-fee':['ebay-seller-fee-profit','etsy-fee-profit','profit-margin'],
  'amazon-fba-fee-profit':['profit-margin','roi','break-even-roas'],
  'youtube-money-rpm-earnings':['tiktok-creator-rewards','influencer-engagement-rate'],
  'tiktok-creator-rewards':['tiktok-engagement-rate','youtube-money-rpm-earnings'],
  'instagram-engagement-rate':['instagram-money-sponsorship','influencer-engagement-rate'],
  'influencer-engagement-rate':['instagram-engagement-rate','tiktok-engagement-rate'],
  'tiktok-engagement-rate':['tiktok-creator-rewards','influencer-engagement-rate'],
  'instagram-money-sponsorship':['instagram-engagement-rate','influencer-engagement-rate'],
  'profit-margin':['markup','roi','break-even-roas'],
  'markup':['profit-margin','shopify-profit-margin'],
  'roi':['profit-margin','break-even-roas'],
  'break-even-roas':['roi','profit-margin','customer-acquisition-cost'],
  'customer-lifetime-value':['customer-acquisition-cost','profit-margin'],
  'customer-acquisition-cost':['customer-lifetime-value','break-even-roas','roi'],
};

export const businessReleasePreviewCalculators = proposedBusinessCalculators.flatMap(calculator => {
  const id = calculator.id as keyof typeof businessReleasePreviewRoutes;
  const previewRoute = businessReleasePreviewRoutes[id];
  return calculator.implementationStatus === 'implemented' && previewRoute
    ? [{ ...calculator, previewRoute, relatedCalculatorIds: businessCalculatorRelationships[id] }]
    : [];
});

