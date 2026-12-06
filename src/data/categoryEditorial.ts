export type CategoryEditorialContent = {
  purpose: string;
  intendedAudience: string;
  commonCalculations: readonly string[];
  selectionGuidance: string;
  limitations: string;
  faqs: readonly { question: string; answer: string }[];
};

export const categoryEditorialContent: Readonly<Record<string, CategoryEditorialContent>> = {
  'loan-mortgage': {
    purpose:
      'Loan and mortgage calculators help turn a principal amount, interest rate and repayment period into an understandable payment estimate and schedule.',
    intendedAudience:
      'These tools are useful for borrowers comparing repayment scenarios or reviewing how interest and principal change over time.',
    commonCalculations: [
      'Estimated periodic payment',
      'Total interest across the selected term',
      'Reducing principal balance after each payment',
    ],
    selectionGuidance:
      'Use the Mortgage Calculator when you need a reducing-balance amortization estimate. Enter the rate and term shown by your lender, then compare the result with the lender disclosure.',
    limitations:
      'Results do not include every possible fee, tax, insurance charge or lender-specific rounding rule unless the calculator explicitly asks for it.',
    faqs: [
      {
        question: 'Is the mortgage result a lender quote?',
        answer: 'No. It is an informational estimate based on the values entered and does not replace a lender offer or disclosure.',
      },
      {
        question: 'Does the schedule use a reducing balance?',
        answer: 'Yes. The published Mortgage Calculator applies each payment to interest and the remaining principal balance.',
      },
    ],
  },
  math: {
    purpose:
      'Math calculators provide a convenient way to evaluate everyday arithmetic, percentages and supported scientific expressions.',
    intendedAudience:
      'The homepage calculator is suitable for general users who need a quick browser-based calculation without creating an account.',
    commonCalculations: [
      'Arithmetic with parentheses and decimal values',
      'Percentages and square roots',
      'Supported trigonometric functions in degree or radian mode',
    ],
    selectionGuidance:
      'Open the Basic and Advanced Calculator for arithmetic or supported scientific expressions. Review the displayed expression before evaluating it.',
    limitations:
      'The calculator accepts a deliberately limited mathematical syntax and is not a symbolic algebra or professional engineering system.',
    faqs: [
      {
        question: 'Can I use a physical keyboard?',
        answer: 'Yes. The calculator supports physical keyboards and numeric keypads while keeping the on-screen keypad available.',
      },
      {
        question: 'Does it use unsafe code evaluation?',
        answer: 'No. Expressions are handled by the site’s supported mathematical parser rather than eval or Function.',
      },
    ],
  },
  'age-date-time': {
    purpose:
      'Age, date and time calculators answer calendar-based questions such as exact age, days between dates and time remaining until an event.',
    intendedAudience:
      'They are useful for forms, personal planning, birthdays, event countdowns and comparing calendar dates.',
    commonCalculations: [
      'Exact calendar age in years, months and days',
      'Signed or absolute differences between two dates',
      'Days lived or days remaining until an event',
    ],
    selectionGuidance:
      'Choose Age Calculator for a complete age breakdown, Date Difference for two arbitrary dates, or Days Until for an event countdown.',
    limitations:
      'Calendar results depend on valid dates. These tools use calendar-day logic and should not be interpreted as elapsed hours across time-zone or daylight-saving transitions.',
    faqs: [
      {
        question: 'Are leap years handled?',
        answer: 'Yes. Published age and date utilities use shared calendar logic that accounts for leap years and month lengths.',
      },
      {
        question: 'What happens when both dates are identical?',
        answer: 'The difference is zero rather than a negative or invalid duration.',
      },
    ],
  },
  education: {
    purpose:
      'Education calculators help users understand age on an admission cut-off date or check a clearly identified examination age window.',
    intendedAudience:
      'These tools are intended for students, parents and applicants who want an initial age calculation before checking official requirements.',
    commonCalculations: [
      'Age on a school admission cut-off date',
      'Age on an examination-specific reference date',
      'Category-aware upper-age checks where verified rules are available',
    ],
    selectionGuidance:
      'Use School Admission Age for a chosen cut-off date. Use the UPSC calculator only for the examination year and categories stated on that page.',
    limitations:
      'Admission and examination rules can change. Always confirm the relevant school policy or official notification before relying on eligibility results.',
    faqs: [
      {
        question: 'Does the UPSC calculator apply to every examination year?',
        answer: 'No. The current published tool identifies UPSC CSE 2026 and its verified reference rules.',
      },
      {
        question: 'Is a school required to accept the calculated result?',
        answer: 'No. Schools may apply their own cut-off dates and policies, which should be confirmed directly.',
      },
    ],
  },
  'everyday-utility': {
    purpose:
      'Everyday and utility tools cover lightweight browser-based questions that do not belong to a formal financial, date or education category.',
    intendedAudience:
      'This category is for general visitors looking for simple utility or entertainment-only experiences.',
    commonCalculations: [
      'Repeatable entertainment-only name scores',
    ],
    selectionGuidance:
      'Read the tool description before use so that entertainment results are not confused with factual or professional assessments.',
    limitations:
      'Entertainment tools do not measure real compatibility, relationships or personal outcomes.',
    faqs: [
      {
        question: 'Is the Love Calculator scientific?',
        answer: 'No. It produces a repeatable entertainment-only score and makes no factual relationship claim.',
      },
    ],
  },
  'platform-marketplace-fees': {
    purpose: 'Estimate how payment processing and marketplace charges affect the amount received from a transaction and the remaining seller profit.',
    intendedAudience: 'Online merchants, marketplace sellers, freelancers and operators comparing transaction costs or pricing products.',
    commonCalculations: ['Payment processing fees and net receipts', 'Marketplace selling fees and order contribution', 'Break-even price and estimated monthly profit'],
    selectionGuidance: 'Choose the Stripe or PayPal calculator for payment receipts. Select eBay, Etsy, Depop, Shopify or Amazon FBA when the corresponding selling model matches your account and order assumptions.',
    limitations: 'Fee schedules vary by account, market, payment classification and date. Some costs require manual entry. Check your actual platform statement; results are estimates, not settlement quotes.',
    faqs: [
      { question: 'Are platform fees the same for all sellers?', answer: 'No. The supported rules, currencies and exclusions differ by calculator. Select the applicable account market and transaction type.' },
      { question: 'Is the net payment amount the same as profit?', answer: 'No. Net payment receipts exclude modeled processing fees; profit also depends on acquisition, fulfillment, advertising and other costs.' },
    ],
  },
  'creator-economy': {
    purpose: 'Estimate creator earnings or sponsorship income and compare engagement rates using clearly identified audience and revenue inputs.',
    intendedAudience: 'Video creators, social media managers, influencers and teams evaluating content or sponsorship scenarios.',
    commonCalculations: ['Revenue estimates from views and user-entered RPM', 'Engagement based on the selected audience metric', 'Sponsorship revenue and target interaction scenarios'],
    selectionGuidance: 'Use YouTube or TikTok earnings tools for the corresponding video revenue model. Use the Instagram, TikTok or universal engagement calculator to compare interaction rates. Use Instagram Money for sponsorship scenarios.',
    limitations: 'Results are illustrative and do not predict platform payouts or guaranteed sponsorship rates. Eligible views, geography, audience behavior and actual revenue arrangements may differ.',
    faqs: [
      { question: 'Does the same number of views always generate the same income?', answer: 'No. Earnings depend on the relevant revenue model, eligible views and the RPM or sponsorship assumptions entered.' },
      { question: 'Can engagement rates be compared across platforms?', answer: 'Use the same interaction definition and denominator for a meaningful comparison; follower-based and view-based rates measure different things.' },
    ],
  },
  'ecommerce-saas': {
    purpose: 'Translate sales, acquisition costs and advertising assumptions into profitability and customer economics metrics.',
    intendedAudience: 'Retailers, online business owners, marketing teams and subscription businesses reviewing unit economics.',
    commonCalculations: ['Gross, operating and net profit margins', 'Markup and target selling prices', 'ROI, ROAS and break-even advertising revenue', 'Customer acquisition cost and lifetime value'],
    selectionGuidance: 'Use Profit Margin or Markup to evaluate pricing. Choose ROI for investment return or ROAS for advertising efficiency. Use Customer Acquisition Cost and Customer Lifetime Value for customer economics under consistent assumptions.',
    limitations: 'These tools do not verify attribution, forecast actual customer behavior or calculate tax automatically. Use consistent currency and reporting periods, and include relevant costs.',
    faqs: [
      { question: 'Are markup and margin identical?', answer: 'No. Markup divides profit by cost; margin divides profit by revenue or selling price.' },
      { question: 'Does a high ROAS guarantee a profitable campaign?', answer: 'No. Advertising revenue must also cover the relevant product, fulfillment and campaign costs.' },
    ],
  },
};
