import type { PlatformFeeRuleSet } from './platformFeeRules.ts';
import type { BusinessCurrencyCode } from './calculatorRegistry.ts';

export type PayPalMarket = 'US' | 'GB' | 'CA' | 'AU' | 'IN';
type PayPalRate = { market: PayPalMarket; name: string; currency: BusinessCurrencyCode; classification: string; label: string; rate: string; fixed: string };
export const paypalRateTable: readonly PayPalRate[] = [
  {"market": "US", "name": "United States", "currency": "USD", "classification": "goods-domestic", "label": "Goods & Services — domestic", "rate": "2.99", "fixed": "0"},
  {"market": "US", "name": "United States", "currency": "USD", "classification": "goods-international", "label": "Goods & Services — international", "rate": "4.49", "fixed": "0"},
  {"market": "US", "name": "United States", "currency": "USD", "classification": "checkout-domestic", "label": "PayPal Checkout — domestic", "rate": "3.49", "fixed": "0.49"},
  {"market": "US", "name": "United States", "currency": "USD", "classification": "checkout-international", "label": "PayPal Checkout — international", "rate": "4.99", "fixed": "0.49"},
  {"market": "US", "name": "United States", "currency": "USD", "classification": "card-domestic", "label": "Standard credit/debit card — domestic", "rate": "2.99", "fixed": "0.49"},
  {"market": "US", "name": "United States", "currency": "USD", "classification": "card-international", "label": "Standard credit/debit card — international", "rate": "4.49", "fixed": "0.49"},
  {"market": "GB", "name": "United Kingdom", "currency": "GBP", "classification": "commercial-domestic", "label": "Standard commercial — UK / Crown Dependencies", "rate": "2.9", "fixed": "0.30"},
  {"market": "GB", "name": "United Kingdom", "currency": "GBP", "classification": "commercial-eea", "label": "Standard commercial — EEA sender", "rate": "4.19", "fixed": "0.30"},
  {"market": "GB", "name": "United Kingdom", "currency": "GBP", "classification": "commercial-other", "label": "Standard commercial — other international sender", "rate": "4.89", "fixed": "0.30"},
  {"market": "CA", "name": "Canada", "currency": "CAD", "classification": "commercial-domestic", "label": "Standard commercial — domestic", "rate": "2.9", "fixed": "0.30"},
  {"market": "CA", "name": "Canada", "currency": "CAD", "classification": "commercial-us", "label": "Standard commercial — US sender", "rate": "3.7", "fixed": "0.30"},
  {"market": "CA", "name": "Canada", "currency": "CAD", "classification": "commercial-other", "label": "Standard commercial — other international sender", "rate": "3.9", "fixed": "0.30"},
  {"market": "AU", "name": "Australia", "currency": "AUD", "classification": "commercial-domestic", "label": "Standard commercial — domestic", "rate": "2.9", "fixed": "0.30"},
  {"market": "AU", "name": "Australia", "currency": "AUD", "classification": "commercial-international", "label": "Standard commercial — international", "rate": "3.9", "fixed": "0.30"},
  {"market": "IN", "name": "India", "currency": "USD", "classification": "commercial-international", "label": "International receipt in USD (before tax / FX)", "rate": "4.4", "fixed": "0.30"},
];
export const paypalOfficialUrls: Record<PayPalMarket, string> = {"US": "https://www.paypal.com/us/business/paypal-business-fees", "GB": "https://www.paypal.com/uk/business/paypal-business-fees", "CA": "https://www.paypal.com/ca/business/paypal-business-fees", "AU": "https://www.paypal.com/au/business/paypal-business-fees", "IN": "https://www.paypal.com/in/business/paypal-business-fees"};
export const paypalExclusions = [
  'Receiving commercial payments only; personal transfers, QR, donations, invoices, micropayments, alternative payment methods, Pay Later and negotiated plans excluded.',
  'Excludes taxes on fees, exchange-rate spreads, conversion, bank withdrawals, refunds, holds and disputes. Net means receipt after modeled transaction fees only.',
  'UK EEA additional service fees under separate agreements and optional tiered pricing are excluded. India supports international USD receipts only, before applicable taxes and INR settlement.',
];
export const paypalFeeRuleSets: readonly PlatformFeeRuleSet[] = paypalRateTable.map(row => ({
  platformId: 'paypal', ruleVersion: `paypal-${row.market.toLowerCase()}-${row.classification}-2026-12-05`, market: row.market,
  currency: row.currency, transactionType: row.classification, sellerOrAccountTier: 'standard',
  components: [{ kind: 'percentage', ratePercent: row.rate, appliesTo: 'gross receipt' }, { kind: 'fixed', amount: row.fixed }],
  effectiveFrom: null, effectiveTo: null, lastVerifiedDate: '2026-12-05',
  officialSourceTitle: `PayPal ${row.name} merchant fees`, officialSourceUrl: paypalOfficialUrls[row.market],
  sourceVerificationStatus: 'verified', reviewStatus: 'verified-current', recommendedNextReview: '2027-03-05',
  assumptions: ['Public merchant schedule; standard plan only.', 'Received currency only, no exchange conversion.', 'Nearest minor-unit rounding is an estimator convention, not a verified PayPal rounding policy.'],
  exclusionsAndLimitations: paypalExclusions,
}));
