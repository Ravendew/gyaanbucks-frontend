import { businessReleasePreviewRoutes } from '../data/businessReleasePreview.ts';

export type BusinessLaunchEvidence = {
  reviewedOn: string;
  reviewerReference: string;
  ownerApprovedOn: string;
  ownerApprovalReference: string;
  sourceReviewReference: string;
  browserReportReference: string;
  accessibilityReportReference: string;
  structuredDataReportReference: string;
};

// Record ONLY completed, documented reviews. No implied approvals or synthetic dates.
// All 19 calculators must have individual records before the batch can launch.
export const businessLaunchEvidence: Readonly<Partial<Record<string, BusinessLaunchEvidence>>> = {
  "stripe-fee": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "paypal-goods-services-fee": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "ebay-seller-fee-profit": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "etsy-fee-profit": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "shopify-profit-margin": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "depop-fee": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "amazon-fba-fee-profit": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "youtube-money-rpm-earnings": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "tiktok-creator-rewards": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "instagram-engagement-rate": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "influencer-engagement-rate": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "tiktok-engagement-rate": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "instagram-money-sponsorship": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "profit-margin": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "markup": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "roi": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "break-even-roas": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "customer-lifetime-value": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  },
  "customer-acquisition-cost": {
    "reviewedOn": "2026-12-06",
    "reviewerReference": "GB-EDITORIAL-20261206-001",
    "ownerApprovedOn": "2026-12-06",
    "ownerApprovalReference": "GB-EDITORIAL-20261206-001: explicit owner approval",
    "sourceReviewReference": "GB-EDITORIAL-20261206-001: human review of applicable sources and content",
    "browserReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b",
    "accessibilityReportReference": "release-final-quality.json sha256:e90708a67055816fc1ab262c6be5b32edf71a58f0758c501a9629c79cdbc7df8; manual review GB-EDITORIAL-20261206-001",
    "structuredDataReportReference": "release-browser-qa.json sha256:39009295aee1cca840e453dac22acb5b9cce85c76b5734c624372e8a55f30f7b"
  }
};

export function isValidLaunchEvidence(record: BusinessLaunchEvidence | undefined): record is BusinessLaunchEvidence {
  if (!record) return false;
  const date = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  return date(record.reviewedOn) && date(record.ownerApprovedOn) && record.ownerApprovedOn >= record.reviewedOn &&
    [record.reviewerReference, record.ownerApprovalReference, record.sourceReviewReference,
      record.browserReportReference, record.accessibilityReportReference, record.structuredDataReportReference]
      .every(value => typeof value === 'string' && value.trim().length > 0 && !/^(?:pending|todo|n\/a|placeholder|example)$/i.test(value.trim()));
}

export function hasCompleteLaunchEvidence(records: Readonly<Partial<Record<string, BusinessLaunchEvidence>>> = businessLaunchEvidence) {
  const ids = Object.keys(businessReleasePreviewRoutes);
  return Object.keys(records).length === ids.length && ids.every(id => isValidLaunchEvidence(records[id]));
}
