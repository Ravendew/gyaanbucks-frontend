import { businessToolsEnabled } from './localBusinessPreview.ts';

export type BusinessHomepageLaunchConfig = {
  launchApproved: boolean;
  minimumPublishedBusinessCalculators: number;
  minimumPublishedBusinessCategories: number;
  currentFeaturedCalculatorIds: readonly string[];
  futureFeaturedBusinessCalculatorIds: readonly string[];
};

export const businessHomepageLaunchConfig: BusinessHomepageLaunchConfig = {
  // Business discovery is enabled in protected QA or an evidence-gated launch.
  launchApproved: businessToolsEnabled,
  minimumPublishedBusinessCalculators: 6,
  minimumPublishedBusinessCategories: businessToolsEnabled ? 3 : 4,
  currentFeaturedCalculatorIds: [
    'age-calculator',
    'mortgage-calculator',
    'date-difference',
    'school-admission-age',
  ],
  futureFeaturedBusinessCalculatorIds: [
    'stripe-fee',
    'break-even-roas',
    'ebay-seller-fee-profit',
    'paypal-goods-services-fee',
    'youtube-money-rpm-earnings',
    'amazon-fba-fee-profit',
  ],
};
