import {
  primaryBusinessCategoryDefinitions,
  proposedBusinessCalculators,
  type PrimaryBusinessCategoryId,
} from '../data/businessCalculatorPlan.ts';
import type { SearchIntentContract } from '../lib/calculatorPublishing/contracts.ts';

const overlapNotes: Readonly<Record<string, readonly string[]>> = {
  'profit-margin': ['Income statement margins and gross-margin target pricing; distinguish from stock margin and markup pricing.'],
  'roi': ['Total and annualized investment return; distinguish from advertising revenue return.'],
  'markup': ['Cost-based pricing and markup conversion; distinguish from income statement margins.'],
  'instagram-engagement-rate': ['Instagram-specific post and Reels metrics; keep distinct from cross-platform influencer comparisons.'],
  'influencer-engagement-rate': ['Cross-platform comparison; do not duplicate Instagram-specific content.'],
  'stripe-fee': ['Stripe payment, processing-fee and net-payment variations belong to this single comprehensive intent.'],
  'ebay-seller-fee-profit': ['eBay selling fee, final-value fee and seller-profit variations belong to this single intent.'],
  'youtube-money-rpm-earnings': ['YouTube money, earnings and RPM variations belong to this comprehensive calculator; sponsorship pricing remains a distinct intent.'],
  'customer-acquisition-cost': ['CAC and customer acquisition cost are one intent and must not become separate pages.'],
  'ecommerce-conversion-rate-aov': ['Conversion rate and AOV share one approved combined workflow; split pages require owner review.'],
  'wholesale-vs-retail-margin': ['Wholesale margin, retail margin and markup comparison belong to one comparison intent.'],
};

const relatedIntentOverrides: Readonly<Record<string, readonly string[]>> = {
  'customer-lifetime-value': ['customer-acquisition-cost', 'break-even-roas', 'profit-margin'],
  'customer-acquisition-cost': ['customer-lifetime-value', 'break-even-roas', 'roi'],
  'stripe-fee': ['paypal-goods-services-fee', 'freelance-hourly-rate', 'agency-profit-margin-overhead'],
  'break-even-roas': ['customer-acquisition-cost', 'customer-lifetime-value', 'dropshipping-profit'],
  'freelance-hourly-rate': ['freelance-project-quote', 'billable-hours-utilization', 'freelance-retainer-pricing'],
  'youtube-money-rpm-earnings': ['youtube-sponsorship-rate', 'affiliate-commission-roi', 'course-launch-revenue'],
};

function expectedFunctionality(calculationType: string): readonly string[] {
  if (calculationType.includes('tax')) return ['Accept explicit tax-year and filing assumptions', 'Return a scoped estimate with jurisdiction limitations'];
  if (calculationType.includes('platform') || calculationType.includes('marketplace')) return ['Calculate ordered fees from verified market rules', 'Show total fees and net proceeds'];
  if (calculationType.includes('pricing')) return ['Accept user-supplied pricing assumptions', 'Explain the resulting price and margin'];
  if (calculationType.includes('payout') || calculationType.includes('earnings')) return ['Separate user assumptions from platform rules', 'Show estimated gross and net earnings'];
  if (calculationType.includes('inventory')) return ['Calculate demand, lead-time and buffer inputs', 'Explain integer-unit rounding'];
  return ['Calculate the named business metric from explicit inputs', 'Explain formula, assumptions and result interpretation'];
}

export const businessCalculatorSearchIntentPlan: readonly SearchIntentContract[] =
  proposedBusinessCalculators.map((calculator) => {
    const categoryPeers = proposedBusinessCalculators
      .filter(({ category, id }) => category === calculator.category && id !== calculator.id)
      .slice(0, 3)
      .map(({ id }) => id);
    return {
      calculatorId: calculator.id,
      primaryUserProblem: `Calculate ${calculator.title.replace(/ Calculator(?: \(.+\))?$/, '').toLowerCase()} from explicit business inputs and documented assumptions.`,
      primarySearchIntent: `Use an interactive ${calculator.calculationType} tool and understand the resulting business metric.`,
      phraseVariations: [...new Set([calculator.title.toLowerCase(), ...calculator.searchKeywords])],
      expectedFunctionality: expectedFunctionality(calculator.calculationType),
      relatedCalculatorIntents: relatedIntentOverrides[calculator.id] ?? categoryPeers,
      potentialOverlap: overlapNotes[calculator.id] ?? [],
      proposedCanonicalRoute: calculator.proposedCanonicalRoute,
      keywordResearch: {
        status: 'unavailable',
        note: 'No verified Keyword Planner export is present locally. Search volume, CPC and organic difficulty are intentionally not invented.',
      },
    };
  });

export const businessCategoryEditorialRequirements: Readonly<Record<PrimaryBusinessCategoryId, {
  purpose: string;
  audience: readonly string[];
  calculationTypes: readonly string[];
  selectionQuestions: readonly string[];
  useCases: readonly string[];
  requiredAssumptionTopics: readonly string[];
  relatedCategoryIds: readonly PrimaryBusinessCategoryId[];
}>> = {
  'platform-marketplace-fees': {
    purpose: 'Help sellers and service businesses understand verified platform charges and net proceeds.',
    audience: ['marketplace sellers', 'freelancers receiving payments', 'e-commerce operators'],
    calculationTypes: ['payment fees', 'marketplace commissions', 'net proceeds', 'profit after supplied costs'],
    selectionQuestions: ['Which platform, market, currency, transaction type and seller tier apply?'],
    useCases: ['Price a transaction', 'compare fee structures', 'estimate net proceeds'],
    requiredAssumptionTopics: ['fee base', 'effective period', 'market', 'currency', 'excluded charges'],
    relatedCategoryIds: ['freelancer-business', 'ecommerce-saas'],
  },
  'freelancer-business': {
    purpose: 'Support pricing, capacity and carefully scoped operational or tax planning.',
    audience: ['freelancers', 'consultants', 'independent contractors', 'agencies'],
    calculationTypes: ['hourly and project pricing', 'utilization', 'retainers', 'scoped tax estimates'],
    selectionQuestions: ['Is the need pricing, utilization, contract cost, or jurisdiction-specific tax estimation?'],
    useCases: ['Prepare a quote', 'allocate overhead', 'plan billable capacity'],
    requiredAssumptionTopics: ['billable hours', 'business costs', 'take-home distinction', 'tax scope'],
    relatedCategoryIds: ['platform-marketplace-fees', 'ecommerce-saas'],
  },
  'creator-economy': {
    purpose: 'Model creator revenue and engagement using verified rules or clearly user-supplied assumptions.',
    audience: ['creators', 'influencers', 'streamers', 'digital product businesses'],
    calculationTypes: ['RPM estimates', 'sponsorship scenarios', 'engagement', 'affiliate and launch revenue'],
    selectionQuestions: ['Is the input a verified platform rule, user rate, historical result, or scenario assumption?'],
    useCases: ['Compare sponsorship scenarios', 'estimate revenue', 'interpret engagement'],
    requiredAssumptionTopics: ['nonguaranteed outcomes', 'monetized views', 'reach basis', 'platform limitations'],
    relatedCategoryIds: ['platform-marketplace-fees', 'ecommerce-saas'],
  },
  'ecommerce-saas': {
    purpose: 'Explain profitability, growth, customer economics, subscriptions and inventory metrics.',
    audience: ['e-commerce operators', 'SaaS teams', 'digital marketers', 'agencies'],
    calculationTypes: ['profitability', 'ROAS', 'CAC and LTV', 'churn', 'inventory planning'],
    selectionQuestions: ['Is the decision about profit, acquisition, retention, forecasting, or stock?'],
    useCases: ['Set pricing', 'evaluate campaigns', 'monitor subscriptions', 'plan reorder timing'],
    requiredAssumptionTopics: ['included costs', 'metric methodology', 'forecast versus annualization', 'data completeness'],
    relatedCategoryIds: ['platform-marketplace-fees', 'freelancer-business', 'creator-economy'],
  },
};

export function validateSearchIntentPlan(): string[] {
  const errors: string[] = [];
  const plannedIds = new Set(proposedBusinessCalculators.map(({ id }) => id));
  const ids = new Set<string>();
  const routes = new Set<string>();
  for (const entry of businessCalculatorSearchIntentPlan) {
    if (ids.has(entry.calculatorId)) errors.push(`Duplicate search-intent ID: ${entry.calculatorId}`);
    if (routes.has(entry.proposedCanonicalRoute)) errors.push(`Duplicate proposed canonical: ${entry.proposedCanonicalRoute}`);
    if (!entry.phraseVariations.length || !entry.expectedFunctionality.length) errors.push(`Incomplete search intent: ${entry.calculatorId}`);
    for (const relatedId of entry.relatedCalculatorIntents) {
      if (!plannedIds.has(relatedId)) errors.push(`Unknown related intent ${relatedId} for ${entry.calculatorId}`);
    }
    ids.add(entry.calculatorId);
    routes.add(entry.proposedCanonicalRoute);
  }
  if (ids.size !== 56) errors.push('Search-intent plan must cover all 56 planned calculators.');
  if (Object.keys(businessCategoryEditorialRequirements).length !== primaryBusinessCategoryDefinitions.length) {
    errors.push('Every primary business category needs editorial requirements.');
  }
  return errors;
}
