export const officialGuidanceVerificationDate = '2026-12-05';

export const officialGoogleGuidance = [
  {
    id: 'people-first-content',
    title: 'Creating helpful, reliable, people-first content',
    url: 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['original-useful-content', 'accuracy', 'who-how-why', 'financial-topic-trust'],
  },
  {
    id: 'search-spam-policies',
    title: 'Spam policies for Google web search',
    url: 'https://developers.google.com/search/docs/essentials/spam-policies',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['scaled-content-abuse', 'misleading-functionality', 'search-manipulation'],
  },
  {
    id: 'generative-ai-content',
    title: "Google Search's guidance on using generative AI content on your website",
    url: 'https://developers.google.com/search/docs/fundamentals/using-gen-ai-content',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['manual-fact-checking', 'accuracy', 'quality', 'relevance'],
  },
  {
    id: 'structured-data-guidelines',
    title: 'General structured data guidelines',
    url: 'https://developers.google.com/search/docs/appearance/structured-data/sd-policies',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['visible-content-match', 'required-properties', 'no-rich-result-guarantee'],
  },
  {
    id: 'canonical-guidance',
    title: 'How to specify a canonical with rel=canonical and other methods',
    url: 'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['self-canonical', 'consistent-signals', 'canonical-internal-links'],
  },
  {
    id: 'sitemap-guidance',
    title: 'Build and submit a sitemap',
    url: 'https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['absolute-canonical-urls', 'indexable-pages-only', 'submission-not-indexing-guarantee'],
  },
  {
    id: 'adsense-site-readiness',
    title: "Make sure your site's pages are ready for AdSense",
    url: 'https://support.google.com/adsense/answer/7299563',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['unique-relevant-content', 'clear-navigation', 'user-experience'],
  },
  {
    id: 'adsense-program-policies',
    title: 'AdSense Program policies',
    url: 'https://support.google.com/publisherpolicies/answer/48182',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['non-deceptive-navigation', 'site-behavior', 'ad-placement'],
  },
  {
    id: 'adsense-consent',
    title: 'Google consent management requirements for serving ads in the EEA, the UK, and Switzerland',
    url: 'https://support.google.com/adsense/answer/13554020',
    verifiedOn: officialGuidanceVerificationDate,
    appliesTo: ['certified-cmp', 'tcf', 'regional-consent'],
  },
] as const;

export const claimsGoogleDoesNotMake = [
  'A required minimum calculator count',
  'A required minimum article count',
  'A universal minimum word count',
  'A guaranteed traffic threshold',
  'Guaranteed AdSense approval after a checklist',
  'A required keyword density',
  'Mandatory FAQ rich-result eligibility',
] as const;
