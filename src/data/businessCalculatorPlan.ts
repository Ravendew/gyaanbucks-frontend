import type {
  BusinessCurrencyCode,
  CalculatorDefinition,
  CalculatorFeatureMatrix,
  DevelopmentPriority,
  SupportedJurisdiction,
} from './calculatorRegistry';

export const primaryBusinessCategoryDefinitions = [
  {
    id: 'platform-marketplace-fees',
    classification: 'primary-business',
    name: 'Platform & Marketplace Fees',
    description: 'Future tools for payment processing fees, marketplace commissions, selling costs and net profit.',
    proposedCanonicalRoute: '/categories/platform-marketplace-fees',
    searchKeywords: ['platform fees', 'marketplace fees', 'seller fees', 'payment processing'],
    icon: 'storefront',
    displayOrder: 1,
    published: false,
  },
  {
    id: 'freelancer-business',
    classification: 'primary-business',
    name: 'Freelancer Pricing, Tax & Operations',
    description: 'Future tools for freelancer pricing, project profitability, operations and carefully scoped tax estimates.',
    proposedCanonicalRoute: '/categories/freelancer-business',
    searchKeywords: ['freelancer pricing', 'contractor tax', 'consulting rate', 'agency operations'],
    icon: 'briefcase',
    displayOrder: 2,
    published: false,
  },
  {
    id: 'creator-economy',
    classification: 'primary-business',
    name: 'Creator & Social Media Economy',
    description: 'Future tools for sponsorships, creator earnings, engagement and digital-product revenue.',
    proposedCanonicalRoute: '/categories/creator-economy',
    searchKeywords: ['creator economy', 'influencer rates', 'social media earnings', 'sponsorship'],
    icon: 'creator',
    displayOrder: 3,
    published: false,
  },
  {
    id: 'ecommerce-saas',
    classification: 'primary-business',
    name: 'E-Commerce & SaaS Metrics',
    description: 'Future tools for profitability, acquisition, lifetime value, subscriptions and inventory planning.',
    proposedCanonicalRoute: '/categories/ecommerce-saas',
    searchKeywords: ['ecommerce metrics', 'saas metrics', 'roas', 'ltv', 'cac', 'inventory'],
    icon: 'growth-chart',
    displayOrder: 4,
    published: false,
  },
] as const;

export type PrimaryBusinessCategoryId =
  (typeof primaryBusinessCategoryDefinitions)[number]['id'];

const baseFeatures: CalculatorFeatureMatrix = {
  forwardCalculation: true,
  reverseCalculation: false,
  grossRevenue: false,
  netEarnings: false,
  totalFees: false,
  feeBreakdown: false,
  profitMargin: false,
  customRates: false,
  businessCosts: false,
  scenarioComparison: false,
  monthlyProjection: false,
  annualProjection: false,
  charts: false,
  tables: false,
  copyResult: true,
  shareableLinks: false,
  csvExport: false,
  reset: true,
  validationMessages: true,
};

const featurePresets = {
  fee: { ...baseFeatures, reverseCalculation: true, grossRevenue: true, netEarnings: true, totalFees: true, feeBreakdown: true, profitMargin: true, customRates: true, businessCosts: true, scenarioComparison: true, tables: true },
  pricing: { ...baseFeatures, grossRevenue: true, netEarnings: true, profitMargin: true, customRates: true, businessCosts: true, scenarioComparison: true, monthlyProjection: true, annualProjection: true, tables: true },
  tax: { ...baseFeatures, grossRevenue: true, netEarnings: true, totalFees: true, feeBreakdown: true, businessCosts: true, scenarioComparison: true, annualProjection: true, tables: true },
  earnings: { ...baseFeatures, grossRevenue: true, netEarnings: true, customRates: true, businessCosts: true, scenarioComparison: true, monthlyProjection: true, annualProjection: true, charts: true, tables: true },
  engagement: { ...baseFeatures, customRates: true, scenarioComparison: true, charts: true, tables: true },
  metrics: { ...baseFeatures, grossRevenue: true, netEarnings: true, profitMargin: true, customRates: true, businessCosts: true, scenarioComparison: true, monthlyProjection: true, annualProjection: true, charts: true, tables: true, csvExport: true },
  inventory: { ...baseFeatures, businessCosts: true, scenarioComparison: true, tables: true, csvExport: true },
} as const satisfies Record<string, CalculatorFeatureMatrix>;

type FeaturePreset = keyof typeof featurePresets;

type PlannedSeed = {
  id: string;
  title: string;
  category: PrimaryBusinessCategoryId;
  calculationType: string;
  features: FeaturePreset;
  priority: Exclude<DevelopmentPriority, 'retained'>;
  keywords: readonly string[];
};

const plannedSeeds = [
  { id: 'stripe-fee', title: 'Stripe Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'high', keywords: ['stripe processing fee', 'stripe net payment'] },
  { id: 'paypal-goods-services-fee', title: 'PayPal Goods & Services Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'high', keywords: ['paypal seller fee', 'goods and services'] },
  { id: 'etsy-fee-profit', title: 'Etsy Fee & Profit Calculator', category: 'platform-marketplace-fees', calculationType: 'marketplace-profit', features: 'fee', priority: 'high', keywords: ['etsy fees', 'etsy profit'] },
  { id: 'upwork-fee', title: 'Upwork Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'medium', keywords: ['upwork freelancer fee'] },
  { id: 'fiverr-seller-fee', title: 'Fiverr Seller Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'medium', keywords: ['fiverr commission', 'seller earnings'] },
  { id: 'ebay-seller-fee-profit', title: 'eBay Seller Fee & Profit Calculator', category: 'platform-marketplace-fees', calculationType: 'marketplace-profit', features: 'fee', priority: 'medium', keywords: ['ebay final value fee', 'ebay profit'] },
  { id: 'poshmark-fee', title: 'Poshmark Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'later', keywords: ['poshmark seller fee'] },
  { id: 'shopify-profit-margin', title: 'Shopify Profit Margin Calculator', category: 'platform-marketplace-fees', calculationType: 'marketplace-profit', features: 'fee', priority: 'medium', keywords: ['shopify profit', 'store margin'] },
  { id: 'mercari-seller-fee', title: 'Mercari Seller Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'later', keywords: ['mercari selling fee'] },
  { id: 'depop-fee', title: 'Depop Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'later', keywords: ['depop seller fee'] },
  { id: 'stockx-seller-fee', title: 'StockX Seller Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'later', keywords: ['stockx transaction fee'] },
  { id: 'amazon-fba-fee-profit', title: 'Amazon FBA Fee & Profit Calculator', category: 'platform-marketplace-fees', calculationType: 'tiered-marketplace-profit', features: 'fee', priority: 'medium', keywords: ['amazon fba fees', 'fba profit'] },
  { id: 'patreon-creator-fee', title: 'Patreon Creator Fee Calculator', category: 'platform-marketplace-fees', calculationType: 'platform-fee', features: 'fee', priority: 'later', keywords: ['patreon fee', 'creator net revenue'] },

  { id: 'freelance-hourly-rate', title: 'Freelance Hourly Rate Calculator', category: 'freelancer-business', calculationType: 'pricing', features: 'pricing', priority: 'high', keywords: ['freelance rate', 'hourly pricing'] },
  { id: 'self-employment-tax-1099', title: '1099 Self Employment Tax Calculator', category: 'freelancer-business', calculationType: 'us-tax-estimate', features: 'tax', priority: 'medium', keywords: ['1099 tax', 'self employment tax'] },
  { id: 'freelance-retainer-pricing', title: 'Freelance Retainer Pricing Calculator', category: 'freelancer-business', calculationType: 'pricing', features: 'pricing', priority: 'medium', keywords: ['retainer rate', 'monthly retainer'] },
  { id: 'consulting-rate', title: 'Consulting Rate Calculator', category: 'freelancer-business', calculationType: 'pricing', features: 'pricing', priority: 'high', keywords: ['consultant hourly rate', 'consulting fee'] },
  { id: 'freelance-late-payment-fee', title: 'Freelance Late Payment Fee Calculator', category: 'freelancer-business', calculationType: 'contract-fee', features: 'pricing', priority: 'later', keywords: ['late invoice fee', 'overdue payment'] },
  { id: 'contractor-vs-employee-salary', title: 'Contractor vs Employee Salary Calculator', category: 'freelancer-business', calculationType: 'compensation-comparison', features: 'tax', priority: 'medium', keywords: ['contractor salary equivalent', 'employee comparison'] },
  { id: 'quarterly-estimated-tax-us', title: 'Quarterly Estimated Tax Calculator (US)', category: 'freelancer-business', calculationType: 'us-tax-estimate', features: 'tax', priority: 'medium', keywords: ['quarterly tax', 'estimated payments'] },
  { id: 'freelance-project-quote', title: 'Freelance Project Quote Calculator', category: 'freelancer-business', calculationType: 'pricing', features: 'pricing', priority: 'high', keywords: ['project estimate', 'freelance quote'] },
  { id: 'billable-hours-utilization', title: 'Billable Hours Utilization Calculator', category: 'freelancer-business', calculationType: 'operational-metric', features: 'metrics', priority: 'medium', keywords: ['billable utilization', 'agency utilization'] },
  { id: 'freelance-vacation-savings', title: 'Freelance Vacation Savings Calculator', category: 'freelancer-business', calculationType: 'savings-target', features: 'pricing', priority: 'later', keywords: ['time off savings', 'freelancer pto'] },
  { id: 's-corp-vs-llc-tax-savings', title: 'S-Corp vs LLC Tax Savings Calculator', category: 'freelancer-business', calculationType: 'us-tax-comparison', features: 'tax', priority: 'later', keywords: ['s corp election', 'llc tax comparison'] },
  { id: 'agency-profit-margin-overhead', title: 'Agency Profit Margin & Overhead Calculator', category: 'freelancer-business', calculationType: 'business-profitability', features: 'metrics', priority: 'medium', keywords: ['agency margin', 'overhead rate'] },
  { id: 'scope-creep-cost', title: 'Scope Creep Cost Calculator', category: 'freelancer-business', calculationType: 'project-cost', features: 'pricing', priority: 'medium', keywords: ['scope change cost', 'unbilled work'] },

  { id: 'youtube-sponsorship-rate', title: 'YouTube Sponsorship Rate Calculator', category: 'creator-economy', calculationType: 'sponsorship-estimate', features: 'earnings', priority: 'high', keywords: ['youtube sponsor rate', 'brand deal'] },
  { id: 'tiktok-creator-rewards', title: 'TikTok Creator Rewards Calculator', category: 'creator-economy', calculationType: 'platform-payout-estimate', features: 'earnings', priority: 'medium', keywords: ['tiktok rewards', 'creator payout'] },
  { id: 'podcast-sponsorship-cpm', title: 'Podcast Sponsorship CPM Calculator', category: 'creator-economy', calculationType: 'sponsorship-estimate', features: 'earnings', priority: 'high', keywords: ['podcast cpm', 'podcast ad rate'] },
  { id: 'substack-revenue', title: 'Substack Revenue Calculator', category: 'creator-economy', calculationType: 'subscription-revenue', features: 'earnings', priority: 'medium', keywords: ['newsletter revenue', 'paid subscribers'] },
  { id: 'twitch-earnings', title: 'Twitch Earnings Calculator', category: 'creator-economy', calculationType: 'platform-payout-estimate', features: 'earnings', priority: 'medium', keywords: ['twitch revenue', 'streamer earnings'] },
  { id: 'instagram-engagement-rate', title: 'Instagram Engagement Rate Calculator', category: 'creator-economy', calculationType: 'engagement-metric', features: 'engagement', priority: 'high', keywords: ['instagram engagement rate', 'instagram reels engagement', 'instagram post engagement'] },
  { id: 'influencer-engagement-rate', title: 'Influencer Engagement Rate Calculator', category: 'creator-economy', calculationType: 'engagement-metric', features: 'engagement', priority: 'high', keywords: ['engagement rate', 'influencer analytics'] },
  { id: 'youtube-money-rpm-earnings', title: 'YouTube Money, RPM & Earnings Calculator', category: 'creator-economy', calculationType: 'platform-payout-estimate', features: 'earnings', priority: 'high', keywords: ['youtube rpm', 'youtube earnings', 'youtube money'] },
  { id: 'instagram-money-sponsorship', title: 'Instagram Money & Sponsorship Calculator', category: 'creator-economy', calculationType: 'sponsorship-estimate', features: 'earnings', priority: 'medium', keywords: ['instagram sponsor rate', 'instagram earnings'] },
  { id: 'tiktok-engagement-rate', title: 'TikTok Engagement Rate Calculator', category: 'creator-economy', calculationType: 'engagement-metric', features: 'engagement', priority: 'medium', keywords: ['tiktok engagement', 'social analytics'] },
  { id: 'kick-streamer-earnings', title: 'Kick Streamer Earnings Calculator', category: 'creator-economy', calculationType: 'platform-payout-estimate', features: 'earnings', priority: 'later', keywords: ['kick revenue', 'streamer payout'] },
  { id: 'ugc-rate', title: 'UGC Rate Calculator', category: 'creator-economy', calculationType: 'pricing', features: 'pricing', priority: 'high', keywords: ['ugc pricing', 'creator rate'] },
  { id: 'affiliate-commission-roi', title: 'Affiliate Commission & ROI Calculator', category: 'creator-economy', calculationType: 'marketing-profitability', features: 'metrics', priority: 'medium', keywords: ['affiliate commission', 'affiliate roi'] },
  { id: 'course-launch-revenue', title: 'Course Launch Revenue Calculator', category: 'creator-economy', calculationType: 'launch-revenue', features: 'earnings', priority: 'medium', keywords: ['online course sales', 'launch projection'] },

  { id: 'profit-margin', title: 'Profit Margin Calculator', category: 'ecommerce-saas', calculationType: 'profitability', features: 'metrics', priority: 'high', keywords: ['profit margin calculator', 'gross profit margin', 'net profit margin'] },
  { id: 'markup', title: 'Markup Calculator', category: 'ecommerce-saas', calculationType: 'pricing', features: 'pricing', priority: 'high', keywords: ['markup calculator', 'markup percentage', 'selling price'] },
  { id: 'roi', title: 'ROI Calculator', category: 'ecommerce-saas', calculationType: 'investment-return', features: 'metrics', priority: 'high', keywords: ['roi calculator', 'return on investment calculator', 'annualized roi'] },
  { id: 'break-even-roas', title: 'ROAS & Break-Even ROAS Calculator', category: 'ecommerce-saas', calculationType: 'marketing-profitability', features: 'metrics', priority: 'high', keywords: ['break even roas', 'advertising return'] },
  { id: 'dropshipping-profit', title: 'Dropshipping Profit Calculator', category: 'ecommerce-saas', calculationType: 'ecommerce-profitability', features: 'metrics', priority: 'high', keywords: ['dropshipping margin', 'product profit'] },
  { id: 'print-on-demand-pricing', title: 'Print on Demand Pricing Calculator', category: 'ecommerce-saas', calculationType: 'pricing', features: 'pricing', priority: 'high', keywords: ['pod pricing', 'print margin'] },
  { id: 'saas-churn-rate', title: 'SaaS Churn Rate Calculator', category: 'ecommerce-saas', calculationType: 'subscription-metric', features: 'metrics', priority: 'high', keywords: ['customer churn', 'revenue churn'] },
  { id: 'customer-lifetime-value', title: 'Customer Lifetime Value (LTV) Calculator', category: 'ecommerce-saas', calculationType: 'customer-economics', features: 'metrics', priority: 'high', keywords: ['ltv', 'clv', 'lifetime value'] },
  { id: 'customer-acquisition-cost', title: 'Customer Acquisition Cost (CAC) Calculator', category: 'ecommerce-saas', calculationType: 'customer-economics', features: 'metrics', priority: 'high', keywords: ['cac', 'acquisition cost'] },
  { id: 'ecommerce-conversion-rate-aov', title: 'E-Commerce Conversion Rate & AOV Calculator', category: 'ecommerce-saas', calculationType: 'ecommerce-metric', features: 'metrics', priority: 'medium', keywords: ['conversion rate', 'average order value'] },
  { id: 'shopify-bundle-discount-profit', title: 'Shopify Bundle & Discount Profit Calculator', category: 'ecommerce-saas', calculationType: 'ecommerce-profitability', features: 'metrics', priority: 'medium', keywords: ['bundle discount', 'shopify margin'] },
  { id: 'inventory-reorder-point-safety-stock', title: 'Inventory Reorder Point & Safety Stock Calculator', category: 'ecommerce-saas', calculationType: 'inventory-planning', features: 'inventory', priority: 'medium', keywords: ['reorder point', 'safety stock'] },
  { id: 'saas-arr-projection', title: 'SaaS ARR Projection Calculator', category: 'ecommerce-saas', calculationType: 'subscription-projection', features: 'metrics', priority: 'medium', keywords: ['arr forecast', 'annual recurring revenue'] },
  { id: 'freemium-paid-conversion', title: 'Freemium to Paid Conversion Calculator', category: 'ecommerce-saas', calculationType: 'subscription-metric', features: 'metrics', priority: 'later', keywords: ['freemium conversion', 'paid users'] },
  { id: 'email-marketing-roi', title: 'Email Marketing ROI Calculator', category: 'ecommerce-saas', calculationType: 'marketing-profitability', features: 'metrics', priority: 'medium', keywords: ['email roi', 'campaign return'] },
  { id: 'wholesale-vs-retail-margin', title: 'Wholesale vs Retail Margin Calculator', category: 'ecommerce-saas', calculationType: 'margin-comparison', features: 'metrics', priority: 'medium', keywords: ['wholesale margin', 'retail markup'] },
] as const satisfies readonly PlannedSeed[];

const allCurrencies: readonly BusinessCurrencyCode[] = ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'INR'];
const globalMarkets: readonly SupportedJurisdiction[] = ['GLOBAL', 'US', 'GB', 'CA', 'AU', 'EU', 'IN'];
const usOnlyIds = new Set([
  'self-employment-tax-1099',
  'quarterly-estimated-tax-us',
  's-corp-vs-llc-tax-savings',
  'contractor-vs-employee-salary',
]);
const heightenedTaxSourceIds = new Set(usOnlyIds);

const audienceByCategory: Record<PrimaryBusinessCategoryId, readonly string[]> = {
  'platform-marketplace-fees': ['marketplace-sellers', 'ecommerce-businesses', 'freelancers', 'digital-businesses'],
  'freelancer-business': ['freelancers', 'independent-contractors', 'consultants', 'agencies'],
  'creator-economy': ['content-creators', 'influencers', 'streamers', 'digital-product-businesses'],
  'ecommerce-saas': ['ecommerce-businesses', 'saas-businesses', 'digital-marketers', 'agencies'],
};

function sourceRequirementsFor(seed: PlannedSeed): readonly string[] {
  if (seed.calculationType.includes('tax') || heightenedTaxSourceIds.has(seed.id)) {
    return ['authoritative-government-sources', 'applicable-tax-year', 'filing-assumptions', 'qualified-review-where-required'];
  }
  if (seed.calculationType.includes('platform') || seed.category === 'platform-marketplace-fees') {
    return ['authoritative-platform-documentation', 'market-specific-rules', 'effective-fee-period', 'known-exclusions'];
  }
  if (seed.calculationType.includes('payout')) {
    return ['authoritative-platform-documentation', 'estimate-versus-guarantee-disclosure', 'effective-rule-period'];
  }
  return ['formula-verification', 'assumption-documentation', 'worked-examples'];
}

export const proposedBusinessCalculators: readonly CalculatorDefinition[] = plannedSeeds.map(
  (seed) => {
    const usOnly = usOnlyIds.has(seed.id) || seed.id === 'ebay-seller-fee-profit';
    const jurisdictions = ['paypal-goods-services-fee','etsy-fee-profit'].includes(seed.id) ? (['US','GB','CA','AU','IN'] as const) : usOnly ? (['US'] as const) : globalMarkets;
    const currencies = seed.id === 'etsy-fee-profit' ? (['USD','GBP','CAD','AUD','INR'] as const) : seed.id === 'paypal-goods-services-fee' ? (['USD','GBP','CAD','AUD'] as const) : usOnly ? (['USD'] as const) : allCurrencies;

    const stripeTechnicalState = ['stripe-fee', 'paypal-goods-services-fee', 'ebay-seller-fee-profit','etsy-fee-profit','shopify-profit-margin','depop-fee','amazon-fba-fee-profit','youtube-money-rpm-earnings','tiktok-creator-rewards','instagram-engagement-rate','influencer-engagement-rate','tiktok-engagement-rate','instagram-money-sponsorship','profit-margin','markup','roi','break-even-roas','customer-lifetime-value','customer-acquisition-cost'].includes(seed.id) ? {
      lifecycleStatus: 'awaiting-editorial-review' as const,
      implementationStatus: 'implemented' as const,
      ruleVerificationStatus: ['influencer-engagement-rate','profit-margin','markup','roi','break-even-roas','customer-lifetime-value','customer-acquisition-cost'].includes(seed.id) ? 'not-applicable' as const : 'verified' as const,
      editorialReviewStatus: 'awaiting-human-review' as const,
      calculationTestStatus: 'passed' as const,
      lastVerifiedDate: ['influencer-engagement-rate','profit-margin','markup','roi','break-even-roas','customer-lifetime-value','customer-acquisition-cost'].includes(seed.id) ? null : '2026-12-05',
    } : {};
    return {
      id: seed.id,
      title: seed.title,
      shortDescription: ['profit-margin','markup','roi','break-even-roas','customer-lifetime-value','customer-acquisition-cost'].includes(seed.id) ? 'Business pricing and profitability calculator; implemented locally and not published.' : seed.id === 'tiktok-engagement-rate' ? 'TikTok video engagement estimator; implemented locally and not published.' : seed.id === 'instagram-money-sponsorship' ? 'Instagram sponsorship quote and income estimator; implemented locally and not published.' : seed.id === 'influencer-engagement-rate' ? 'Cross-platform campaign engagement comparison; implemented locally and not published.' : seed.id === 'instagram-engagement-rate' ? 'Instagram post and Reels engagement estimator; implemented locally and not published.' : seed.id === 'tiktok-creator-rewards' ? 'TikTok creator rewards and income scenario estimator; implemented locally and not published.' : seed.id === 'youtube-money-rpm-earnings' ? 'YouTube creator earnings and RPM scenario estimator; implemented locally and not published.' : seed.id === 'amazon-fba-fee-profit' ? 'US Amazon FBA and FBM profit estimator; implemented locally and not published.' : seed.id === 'depop-fee' ? 'Depop seller fee and profit estimator; implemented locally and not published.' : seed.id === 'shopify-profit-margin' ? 'Shopify order contribution and monthly profit estimator; implemented locally and not published.' : seed.id === 'etsy-fee-profit' ? 'Etsy order fee and profit estimator; implemented locally and not published.' : seed.id === 'ebay-seller-fee-profit' ? 'US seller fee and profit estimator; implemented locally and not published.' : seed.id === 'paypal-goods-services-fee' ? 'Commercial receipt fee estimator; implemented locally and not published.' : `Proposed ${seed.title.toLowerCase()} for the approved online-business roadmap; not yet implemented or published.`,
      route: null,
      proposedCanonicalRoute: `/tools/business/${seed.id}`,
      category: seed.category,
      classification: 'primary-business',
      searchKeywords: seed.keywords,
      relatedCalculatorIds: [],
      published: false,
      lifecycleStatus: 'planned',
      implementationStatus: 'not-implemented',
      intendedAudience: audienceByCategory[seed.category],
      supportedJurisdictions: jurisdictions,
      supportedCurrencies: currencies,
      calculationType: seed.calculationType,
      developmentPriority: seed.priority,
      sourceRequirements: sourceRequirementsFor(seed),
      ruleVerificationStatus: 'not-started',
      editorialReviewStatus: 'not-started',
      calculationTestStatus: 'not-started',
      effectiveRulePeriod: null,
      lastVerifiedDate: null,
      lastReviewedDate: null,
      featureMatrix: ['profit-margin','markup','roi','break-even-roas','customer-lifetime-value','customer-acquisition-cost'].includes(seed.id) ? { ...featurePresets[seed.features], reverseCalculation: true, shareableLinks: true, csvExport: true, monthlyProjection: false, annualProjection: false, scenarioComparison: false, charts: false } : featurePresets[seed.features],
      market: {
        scope: usOnly ? 'country-specific' : 'global',
        jurisdictions,
        currencies,
      },
      ...stripeTechnicalState,
    };
  },
);

export function validateBusinessCalculatorPlan(
  publicCalculatorRoutes: readonly string[],
  publicCalculatorIds: readonly string[],
  existingCategoryRoutes: readonly string[],
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const routes = new Set(publicCalculatorRoutes);
  const businessCategoryIds = new Set(primaryBusinessCategoryDefinitions.map(({ id }) => id));

  if (primaryBusinessCategoryDefinitions.length !== 4) errors.push('Primary business category count must be 4');
  if (proposedBusinessCalculators.length !== 56) errors.push('Proposed business calculator count must be 56');

  for (const category of primaryBusinessCategoryDefinitions) {
    const count = proposedBusinessCalculators.filter((calculator) => calculator.category === category.id).length;
    if (count !== (category.id === 'creator-economy' ? 14 : category.id === 'ecommerce-saas' ? 16 : 13)) errors.push(`${category.id} has an unexpected proposal count`);
    if (category.published) errors.push(`${category.id} must remain unpublished`);
    if (existingCategoryRoutes.includes(category.proposedCanonicalRoute)) {
      errors.push(`Business category route collision: ${category.proposedCanonicalRoute}`);
    }
  }

  for (const calculator of proposedBusinessCalculators) {
    if (ids.has(calculator.id) || publicCalculatorIds.includes(calculator.id)) {
      errors.push(`Duplicate calculator ID: ${calculator.id}`);
    }
    if (routes.has(calculator.proposedCanonicalRoute)) {
      errors.push(`Canonical route collision: ${calculator.proposedCanonicalRoute}`);
    }
    if (!businessCategoryIds.has(calculator.category as PrimaryBusinessCategoryId)) {
      errors.push(`Invalid business category: ${calculator.id}`);
    }
    if (calculator.published || calculator.route !== null) {
      errors.push(`Unpublished lifecycle violation: ${calculator.id}`);
    }
    if (!calculator.featureMatrix) errors.push(`Missing feature matrix: ${calculator.id}`);

    ids.add(calculator.id);
    routes.add(calculator.proposedCanonicalRoute);
  }

  if (proposedBusinessCalculators.some(({ id, title }) => /onlyfans/i.test(`${id} ${title}`))) {
    errors.push('OnlyFans calculators are excluded');
  }

  return errors;
}
