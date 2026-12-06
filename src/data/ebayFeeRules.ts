import type { PlatformFeeRuleSet } from './platformFeeRules.ts';
export const ebayUrls = {
  standard: 'https://www.ebay.com/help/selling/fees/fees-sellers?id=4822',
  store: 'https://www.ebay.com/help/store-selling-fees/selling/store-selling-fees?id=4809',
  ads: 'https://www.ebay.com/help/selling/promoted-listings/promoted-listings?id=4164',
};
export const ebayExclusions = ['US registered sellers on ebay.com, USD, one item per order, standard seller performance only.', 'Special category exceptions, vehicles, multi-item orders, fee discounts and performance surcharges are excluded.', 'Shipping exceptions, currency conversion, tax on seller fees, refunds, disputes and priority advertising are excluded.', 'Buyer sales tax is entered by the user and assumed remitted by the marketplace; the tax itself is not seller revenue.'];
export const ebayRates = [
  { tier: 'standard', category: 'general', label: 'Eligible standard categories', rate: '13.6', threshold: '7500' },
  { tier: 'standard', category: 'books', label: 'Books & Magazines', rate: '15.3', threshold: '7500' },
  { tier: 'store', category: 'general', label: 'Eligible standard categories', rate: '12.7', threshold: '2500' },
  { tier: 'store', category: 'books', label: 'Books & Magazines', rate: '15.3', threshold: '2500' },
  { tier: 'store', category: 'cameras', label: 'Eligible Cameras & Photo (excluding exceptions)', rate: '9.35', threshold: '2500' },
  { tier: 'store', category: 'phones', label: 'Eligible Cell Phones & Accessories (excluding exceptions)', rate: '9.35', threshold: '2500' },
] as const;
export type EbayTier = typeof ebayRates[number]['tier'];
export const ebayFeeRuleSets: readonly PlatformFeeRuleSet[] = ebayRates.map(r => ({
  platformId: 'ebay', ruleVersion: `ebay-us-${r.tier}-${r.category}-2026-12-05`, market: 'US', currency: 'USD', transactionType: r.category, sellerOrAccountTier: r.tier,
  components: [{kind:'tiered',tiers:[{upTo:r.threshold,percentageRate:r.rate},{upTo:null,percentageRate:'2.35'}]}, {kind:'conditional',condition:'order-total-at-most-10',components:[{kind:'fixed',amount:'0.30'}]}, {kind:'conditional',condition:'order-total-over-10',components:[{kind:'fixed',amount:'0.40'}]}, {kind:'conditional',condition:'international-fee-applies',components:[{kind:'percentage',ratePercent:'1.65',appliesTo:'total sale including buyer tax'}]}],
  effectiveFrom: null, effectiveTo: null, lastVerifiedDate:'2026-12-05', officialSourceTitle:r.tier==='store'?'eBay US Store selling fees':'eBay US Selling fees', officialSourceUrl:ebayUrls[r.tier], sourceVerificationStatus:'verified', reviewStatus:'verified-current', recommendedNextReview:'2027-03-05', assumptions:['One eligible item per order; normal shipping fee base.'], exclusionsAndLimitations:ebayExclusions,
}));
