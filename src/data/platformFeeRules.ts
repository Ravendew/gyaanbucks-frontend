import {amazonFeeRuleSets} from './amazonFeeRules.ts';
import {depopFeeRuleSets} from './depopFeeRules.ts';
import { shopifyFeeRuleSets } from './shopifyFeeRules.ts';
import { etsyFeeRuleSets } from './etsyFeeRules.ts';
import { ebayFeeRuleSets } from './ebayFeeRules.ts';
import { paypalFeeRuleSets } from './paypalFeeRules.ts';
import type {
  BusinessCurrencyCode,
  RuleVerificationStatus,
  SupportedJurisdiction,
} from '@/data/calculatorRegistry';

export type FeeAmountLimit = {
  minimum?: string;
  maximum?: string;
};

export type PlatformFeeComponent =
  | ({ kind: 'percentage'; ratePercent: string; appliesTo: string } & FeeAmountLimit)
  | ({ kind: 'fixed'; amount: string } & FeeAmountLimit)
  | {
      kind: 'tiered';
      tiers: readonly {
        upTo: string | null;
        percentageRate?: string;
        fixedAmount?: string;
      }[];
    }
  | {
      kind: 'conditional';
      condition: string;
      components: readonly PlatformFeeComponent[];
    }
  | {
      kind: 'tax-on-fees';
      ratePercent: string;
      taxName: string;
    };

export type PlatformFeeRuleSet = {
  platformId: string;
  ruleVersion: string;
  market: SupportedJurisdiction;
  currency: BusinessCurrencyCode;
  transactionType: string;
  sellerOrAccountTier: string | null;
  components: readonly PlatformFeeComponent[];
  effectiveFrom: string | null;
  effectiveTo: string | null;
  lastVerifiedDate: string;
  officialSourceTitle: string;
  officialSourceUrl: string;
  sourceVerificationStatus: Exclude<RuleVerificationStatus, 'not-applicable'>;
  reviewStatus: 'verified-current' | 'needs-review' | 'superseded';
  recommendedNextReview: string | null;
  assumptions: readonly string[];
  exclusionsAndLimitations: readonly string[];
};

const verifiedOn = '2026-12-05';
const nextReview = '2027-03-05';
const exclusions = [
  'Standard online card processing only.',
  'Excludes Connect, Billing, Invoicing, Terminal, payouts, disputes, refunds, alternative payment methods, and negotiated pricing.',
];

const rule = (
  market: SupportedJurisdiction,
  currency: BusinessCurrencyCode,
  transactionType: string,
  components: readonly PlatformFeeComponent[],
  source: { title: string; url: string },
  assumptions: readonly string[],
): PlatformFeeRuleSet => ({
  platformId: 'stripe',
  ruleVersion: `stripe-${market.toLowerCase()}-2026-12-05-v1`,
  market,
  currency,
  transactionType,
  sellerOrAccountTier: 'standard',
  components,
  effectiveFrom: null,
  effectiveTo: null,
  lastVerifiedDate: verifiedOn,
  officialSourceTitle: source.title,
  officialSourceUrl: source.url,
  sourceVerificationStatus: 'verified',
  reviewStatus: 'verified-current',
  recommendedNextReview: nextReview,
  assumptions,
  exclusionsAndLimitations: exclusions,
});

const percentage = (ratePercent: string): PlatformFeeComponent => ({
  kind: 'percentage', ratePercent, appliesTo: 'gross transaction amount',
});
const fixed = (amount: string): PlatformFeeComponent => ({ kind: 'fixed', amount });
const conditionalPercentage = (condition: string, ratePercent: string): PlatformFeeComponent => ({
  kind: 'conditional', condition, components: [percentage(ratePercent)],
});

const usSource = { title: 'Stripe United States pricing', url: 'https://stripe.com/pricing' };
const gbSource = { title: 'Stripe United Kingdom pricing', url: 'https://stripe.com/gb/pricing' };
const caSource = { title: 'Stripe Canada pricing', url: 'https://stripe.com/en-ca/pricing' };
const auUpdateSource = { title: 'Stripe Australia card pricing changes', url: 'https://support.stripe.com/questions/updates-to-card-pricing-in-australia-from-october-2026' };
const inSource = { title: 'Stripe India pricing', url: 'https://stripe.com/in/pricing' };

export const verifiedPlatformFeeRuleSets: readonly PlatformFeeRuleSet[] = [
  rule('US', 'USD', 'domestic-card', [
    percentage('2.9'), fixed('0.30'),
    conditionalPercentage('manual-entry', '0.5'),
    conditionalPercentage('international-card', '1.5'),
    conditionalPercentage('currency-conversion', '1'),
  ], usSource, ['US Stripe account using standard public online-card pricing.', 'USD amounts; no foreign-exchange conversion is performed.']),
  rule('GB', 'GBP', 'standard-uk-card', [percentage('1.5'), fixed('0.20'), conditionalPercentage('currency-conversion', '2')], gbSource, ['UK standard consumer card classification.']),
  rule('GB', 'GBP', 'premium-uk-card', [percentage('2.8'), fixed('0.20'), conditionalPercentage('currency-conversion', '2')], gbSource, ['UK premium card classification.']),
  rule('GB', 'GBP', 'eea-card', [percentage('2.5'), fixed('0.20'), conditionalPercentage('currency-conversion', '2')], gbSource, ['EEA-issued card accepted by a UK Stripe account.']),
  rule('GB', 'GBP', 'international-card', [percentage('3.15'), fixed('0.20'), conditionalPercentage('currency-conversion', '2')], gbSource, ['Non-UK, non-EEA international card classification.']),
  rule('CA', 'CAD', 'domestic-card', [
    percentage('2.9'), fixed('0.30'),
    conditionalPercentage('manual-entry', '0.5'),
    conditionalPercentage('international-card', '0.8'),
    conditionalPercentage('currency-conversion', '2'),
  ], caSource, ['Canadian Stripe account using standard public online-card pricing.', 'Payment processing fees are tax-exempt under the cited Stripe Canada tax guidance.']),
  { ...rule('AU', 'AUD', 'domestic-card', [percentage('1.7'), fixed('0.30'), conditionalPercentage('currency-conversion', '2')], auUpdateSource, ['Historical domestic online card rate; card fees include GST.']), ruleVersion: 'stripe-au-domestic-2024-04-01', effectiveFrom: '2024-04-01', effectiveTo: '2026-09-30' },
  { ...rule('AU', 'AUD', 'domestic-card', [percentage('1.65'), fixed('0.30'), conditionalPercentage('currency-conversion', '2')], auUpdateSource, ['Australian domestic online card; card fees include GST.']), ruleVersion: 'stripe-au-domestic-2026-10-01', effectiveFrom: '2026-10-01' },
  { ...rule('AU', 'AUD', 'international-card', [percentage('3.5'), fixed('0.30'), conditionalPercentage('currency-conversion', '2')], auUpdateSource, ['International online card; card fees include GST.']), ruleVersion: 'stripe-au-international-pre-2027-04-01', effectiveFrom: '2026-12-05', effectiveTo: '2027-03-31' },
  { ...rule('AU', 'AUD', 'international-card', [percentage('2.8'), fixed('0.30'), conditionalPercentage('currency-conversion', '2')], auUpdateSource, ['Announced international online card rate effective 1 April 2027; card fees include GST.']), ruleVersion: 'stripe-au-international-2027-04-01', effectiveFrom: '2027-04-01' },
  rule('IN', 'INR', 'domestic-visa-mastercard', [
    percentage('2'),
    { kind: 'conditional', condition: 'transaction-above-inr-2000', components: [{ kind: 'tax-on-fees', ratePercent: '18', taxName: 'GST on Stripe fees' }] },
  ], inSource, ['Credit card issued in India; capped domestic debit MDR is excluded.', '18% GST is applied to Stripe fees only when the card transaction exceeds INR 2,000, per Stripe support guidance.']),
  rule('IN', 'INR', 'international-visa-mastercard', [
    percentage('3'),
    { kind: 'conditional', condition: 'transaction-above-inr-2000', components: [{ kind: 'tax-on-fees', ratePercent: '18', taxName: 'GST on Stripe fees' }] },
  ], inSource, ['Visa or Mastercard issued outside India and charged in INR.']),
  rule('IN', 'INR', 'international-amex', [
    percentage('3.5'),
    { kind: 'conditional', condition: 'transaction-above-inr-2000', components: [{ kind: 'tax-on-fees', ratePercent: '18', taxName: 'GST on Stripe fees' }] },
  ], inSource, ['American Express card issued outside India and charged in INR.']),
  ...paypalFeeRuleSets,
  ...ebayFeeRuleSets,
  ...etsyFeeRuleSets,
  ...shopifyFeeRuleSets,
  ...depopFeeRuleSets,
  ...amazonFeeRuleSets,
];
