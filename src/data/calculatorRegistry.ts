import { businessReleasePreviewCalculators } from './businessReleasePreview.ts';
import { primaryBusinessCategoryDefinitions } from './businessCalculatorPlan.ts';
import { businessToolsEnabled, businessLaunchEnabled } from '../config/localBusinessPreview.ts';
import { businessLaunchEvidence } from '../config/businessLaunchEvidence.ts';
import { filterCalculatorEntries } from '../lib/calculatorSearch.ts';

const generalCategoryDefinitions = [
  {
    classification: 'secondary-general',
    id: 'financial', name: 'Financial Calculators', icon: '💰', displayOrder: 1,
    route: '/categories/financial-calculators',
    description: 'Plan savings, budgets and personal financial decisions.',
    searchKeywords: ['finance', 'money', 'savings', 'budget'],
  },
  {
    classification: 'secondary-general',
    id: 'investment-retirement', name: 'Investment & Retirement', icon: '📈', displayOrder: 2,
    route: '/categories/investment-retirement',
    description: 'Explore investment growth and retirement planning tools.',
    searchKeywords: ['investment', 'retirement', 'compound interest'],
  },
  {
    classification: 'secondary-general',
    id: 'loan-mortgage', name: 'Loan & Mortgage', icon: '🏠', displayOrder: 3,
    route: '/categories/finance',
    description: 'Estimate loan and mortgage payments using transparent schedules.',
    searchKeywords: ['loan', 'mortgage', 'emi', 'amortization'],
  },
  {
    classification: 'secondary-general',
    id: 'tax-salary', name: 'Tax & Salary', icon: '🧾', displayOrder: 4,
    route: '/categories/tax-salary',
    description: 'Understand salary, deductions and tax-related figures.',
    searchKeywords: ['tax', 'salary', 'income', 'payroll'],
  },
  {
    classification: 'secondary-general',
    id: 'business', name: 'Business Calculators', icon: '💼', displayOrder: 5,
    route: '/categories/business-calculators',
    description: 'Calculate practical figures for business planning and operations.',
    searchKeywords: ['business', 'profit', 'margin', 'commerce'],
  },
  {
    classification: 'secondary-general',
    id: 'real-estate-construction', name: 'Real Estate & Construction', icon: '🏗️', displayOrder: 6,
    route: '/categories/real-estate-construction',
    description: 'Estimate property and construction measurements and costs.',
    searchKeywords: ['real estate', 'property', 'construction', 'building'],
  },
  {
    classification: 'secondary-general',
    id: 'health-fitness', name: 'Health & Fitness', icon: '❤️', displayOrder: 7,
    route: '/categories/health-fitness',
    description: 'Use general wellness and fitness estimation tools.',
    searchKeywords: ['health', 'fitness', 'wellness'],
  },
  {
    classification: 'secondary-general',
    id: 'math', name: 'Math Calculators', icon: '🧮', displayOrder: 8,
    route: '/categories/math-calculators',
    description: 'Solve everyday arithmetic and scientific expressions safely.',
    searchKeywords: ['math', 'arithmetic', 'scientific', 'percentage'],
  },
  {
    classification: 'secondary-general',
    id: 'age-date-time', name: 'Age, Date & Time', icon: '📅', displayOrder: 9,
    route: '/categories/age-date',
    description: 'Calculate ages, calendar differences and event countdowns.',
    searchKeywords: ['age', 'date', 'time', 'calendar', 'countdown'],
  },
  {
    classification: 'secondary-general',
    id: 'education', name: 'Education Calculators', icon: '🎓', displayOrder: 10,
    route: '/categories/education-calculators',
    description: 'Use school admission and verified examination age tools.',
    searchKeywords: ['education', 'school', 'exam', 'student'],
  },
  {
    classification: 'secondary-general',
    id: 'unit-converters', name: 'Unit Converters', icon: '📏', displayOrder: 11,
    route: '/categories/unit-converters',
    description: 'Convert common units across supported measurement systems.',
    searchKeywords: ['unit', 'converter', 'measurement', 'metric', 'imperial'],
  },
  {
    classification: 'secondary-general',
    id: 'everyday-utility', name: 'Everyday & Utility Tools', icon: '🛠️', displayOrder: 12,
    route: '/categories/everyday',
    description: 'Use lightweight utility and entertainment tools in your browser.',
    searchKeywords: ['everyday', 'utility', 'fun', 'entertainment'],
  },
] as const;

const implementedCategoryDescriptions: Readonly<Record<string, string>> = {
  'platform-marketplace-fees': 'Estimate payment processing fees, marketplace selling costs, net receipts and seller profitability.',
  'creator-economy': 'Estimate creator earnings, sponsorship revenue and engagement using your own metrics and assumptions.',
  'ecommerce-saas': 'Calculate pricing, profit margins, advertising returns, customer lifetime value and acquisition costs.',
};
const previewCategories = primaryBusinessCategoryDefinitions.filter(category => category.id !== 'freelancer-business').map(category => ({ ...category, route: category.proposedCanonicalRoute, description: implementedCategoryDescriptions[category.id], published: businessLaunchEnabled, icon: category.id === 'platform-marketplace-fees' ? '🏪' : category.id === 'creator-economy' ? '🎬' : '📊' }));
export const calculatorCategoryDefinitions = [...generalCategoryDefinitions, ...(businessToolsEnabled ? previewCategories : [])];
export type CalculatorCategoryId = (typeof generalCategoryDefinitions)[number]['id'] | (typeof primaryBusinessCategoryDefinitions)[number]['id'];

export type CalculatorClassification = 'primary-business' | 'secondary-general';
export type CalculatorLifecycleStatus =
  | 'planned'
  | 'in-development'
  | 'awaiting-source-verification'
  | 'awaiting-editorial-review'
  | 'ready'
  | 'published';
export type CalculatorImplementationStatus = 'not-implemented' | 'implemented';
export type RuleVerificationStatus =
  | 'not-started'
  | 'in-review'
  | 'verified'
  | 'not-applicable';
export type ReviewStatus =
  | 'not-started'
  | 'draft'
  | 'awaiting-source-verification'
  | 'awaiting-human-review'
  | 'changes-required'
  | 'approved'
  | 'legacy-published';
export type CalculationTestStatus = 'not-started' | 'in-progress' | 'passed';
export type DevelopmentPriority = 'high' | 'medium' | 'later' | 'retained';
export type BusinessCurrencyCode = 'USD' | 'GBP' | 'EUR' | 'CAD' | 'AUD' | 'INR';
export type SupportedJurisdiction = 'GLOBAL' | 'US' | 'GB' | 'CA' | 'AU' | 'EU' | 'IN';

export type CalculatorFeatureMatrix = {
  forwardCalculation: boolean;
  reverseCalculation: boolean;
  grossRevenue: boolean;
  netEarnings: boolean;
  totalFees: boolean;
  feeBreakdown: boolean;
  profitMargin: boolean;
  customRates: boolean;
  businessCosts: boolean;
  scenarioComparison: boolean;
  monthlyProjection: boolean;
  annualProjection: boolean;
  charts: boolean;
  tables: boolean;
  copyResult: boolean;
  shareableLinks: boolean;
  csvExport: boolean;
  reset: boolean;
  validationMessages: boolean;
};

export type CalculatorDefinition = {
  id: string;
  title: string;
  shortDescription: string;
  route: string | null;
  proposedCanonicalRoute: string;
  category: string;
  classification: CalculatorClassification;
  searchKeywords: readonly string[];
  relatedCalculatorIds: readonly string[];
  published: boolean;
  lifecycleStatus: CalculatorLifecycleStatus;
  implementationStatus: CalculatorImplementationStatus;
  intendedAudience: readonly string[];
  supportedJurisdictions: readonly SupportedJurisdiction[];
  supportedCurrencies: readonly BusinessCurrencyCode[];
  calculationType: string;
  developmentPriority: DevelopmentPriority;
  sourceRequirements: readonly string[];
  ruleVerificationStatus: RuleVerificationStatus;
  editorialReviewStatus: ReviewStatus;
  calculationTestStatus: CalculationTestStatus;
  effectiveRulePeriod: string | null;
  lastVerifiedDate: string | null;
  lastReviewedDate: string | null;
  featureMatrix: CalculatorFeatureMatrix | null;
  icon?: string;
  market: {
    scope: 'global' | 'country-specific';
    jurisdictions?: readonly string[];
    currencies?: readonly string[];
    measurementSystems?: readonly ('metric' | 'imperial')[];
    rulePeriod?: string;
  };
};

type PublishedCalculatorSeed = Omit<
  CalculatorDefinition,
  | 'proposedCanonicalRoute'
  | 'classification'
  | 'lifecycleStatus'
  | 'implementationStatus'
  | 'intendedAudience'
  | 'supportedJurisdictions'
  | 'supportedCurrencies'
  | 'calculationType'
  | 'developmentPriority'
  | 'sourceRequirements'
  | 'ruleVerificationStatus'
  | 'editorialReviewStatus'
  | 'calculationTestStatus'
  | 'effectiveRulePeriod'
  | 'lastVerifiedDate'
  | 'lastReviewedDate'
  | 'featureMatrix'
  | 'category'
  | 'route'
> & {
  route: string;
  category: CalculatorCategoryId;
};

export type PublishedCalculatorDefinition = Omit<
  CalculatorDefinition,
  | 'route'
  | 'category'
  | 'published'
  | 'lifecycleStatus'
  | 'implementationStatus'
> & {
  route: string;
  category: CalculatorCategoryId;
  published: true;
  lifecycleStatus: 'published';
  implementationStatus: 'implemented';
};

const defineCalculatorRegistry = <
  const Registry extends readonly PublishedCalculatorSeed[],
>(registry: Registry): readonly PublishedCalculatorDefinition[] =>
  registry.map((calculator) => ({
    ...calculator,
    published: true,
    proposedCanonicalRoute: calculator.route,
    classification: 'secondary-general',
    lifecycleStatus: 'published',
    implementationStatus: 'implemented',
    intendedAudience: ['general-public'],
    supportedJurisdictions:
      calculator.market.scope === 'global'
        ? ['GLOBAL']
        : (calculator.market.jurisdictions as readonly SupportedJurisdiction[] | undefined) ?? [],
    supportedCurrencies:
      (calculator.market.currencies as readonly BusinessCurrencyCode[] | undefined) ?? [],
    calculationType: 'retained-general-calculator',
    developmentPriority: 'retained',
    sourceRequirements: [],
    ruleVerificationStatus: calculator.market.rulePeriod ? 'verified' : 'not-applicable',
    editorialReviewStatus: 'legacy-published',
    calculationTestStatus: 'passed',
    effectiveRulePeriod: calculator.market.rulePeriod ?? null,
    lastVerifiedDate: null,
    lastReviewedDate: null,
    featureMatrix: null,
  })) as readonly PublishedCalculatorDefinition[];

const generalCalculatorRegistry = defineCalculatorRegistry([
  {
    id: 'home-calculator',
    title: 'Basic & Advanced Calculator',
    shortDescription:
      'Safe arithmetic, percentages and scientific functions on the home page.',
    route: '/',
    category: 'math',
    searchKeywords: ['basic', 'advanced', 'arithmetic', 'scientific', 'percentage'],
    relatedCalculatorIds: ['age-calculator', 'mortgage-calculator'],
    published: true,
    market: { scope: 'global' },
    icon: '🧮',
  },
  {
    id: 'age-calculator',
    title: 'Age Calculator',
    shortDescription: 'Calculate exact age in years, months and days.',
    route: '/tools/age-calculator',
    category: 'age-date-time',
    searchKeywords: ['age', 'date of birth', 'dob', 'birthday'],
    relatedCalculatorIds: ['age-by-dob', 'age-in-days', 'age-difference'],
    published: true,
    market: { scope: 'global' },
    icon: '🎂',
  },
  {
    id: 'age-by-dob',
    title: 'Age by Date of Birth',
    shortDescription: 'Calculate age on a selected date.',
    route: '/tools/age-calculator/age-by-dob',
    category: 'age-date-time',
    searchKeywords: ['age by dob', 'date of birth', 'age on date'],
    relatedCalculatorIds: ['age-calculator', 'age-in-days', 'age-difference'],
    published: true,
    market: { scope: 'global' },
    icon: '📆',
  },
  {
    id: 'age-difference',
    title: 'Age Difference Calculator',
    shortDescription: 'Compare two dates of birth accurately.',
    route: '/tools/age-calculator/age-difference-calculator',
    category: 'age-date-time',
    searchKeywords: ['age difference', 'compare ages', 'date of birth difference'],
    relatedCalculatorIds: ['age-calculator', 'date-difference', 'age-by-dob'],
    published: true,
    market: { scope: 'global' },
    icon: '↔️',
  },
  {
    id: 'age-in-days',
    title: 'Age in Days',
    shortDescription: 'Count the number of calendar days lived.',
    route: '/tools/age-calculator/age-in-days',
    category: 'age-date-time',
    searchKeywords: ['age in days', 'days lived', 'birthday days'],
    relatedCalculatorIds: ['age-calculator', 'age-by-dob', 'date-difference'],
    published: true,
    market: { scope: 'global' },
    icon: '🗓️',
  },
  {
    id: 'date-difference',
    title: 'Date Difference Calculator',
    shortDescription: 'Find the exact calendar gap between two dates.',
    route: '/tools/age-calculator/date-difference-calculator',
    category: 'age-date-time',
    searchKeywords: ['date difference', 'days between dates', 'calendar gap'],
    relatedCalculatorIds: ['days-until', 'age-difference', 'age-calculator'],
    published: true,
    market: { scope: 'global' },
    icon: '📅',
  },
  {
    id: 'days-until',
    title: 'Days Until Calculator',
    shortDescription: 'Count down to or back from an event date.',
    route: '/tools/age-calculator/days-until-calculator',
    category: 'age-date-time',
    searchKeywords: ['days until', 'countdown', 'event date', 'exam days'],
    relatedCalculatorIds: ['date-difference', 'age-calculator', 'love-calculator'],
    published: true,
    market: { scope: 'global' },
    icon: '⏳',
  },
  {
    id: 'school-admission-age',
    title: 'School Admission Age Calculator',
    shortDescription: 'Calculate age on a school admission cut-off date.',
    route: '/tools/age-calculator/school-admission-age-calculator',
    category: 'education',
    searchKeywords: ['school admission age', 'nursery age', 'lkg age', 'ukg age'],
    relatedCalculatorIds: ['age-calculator', 'age-by-dob', 'days-until'],
    published: true,
    market: { scope: 'country-specific', jurisdictions: ['IN'] },
    icon: '🏫',
  },
  {
    id: 'upsc-age',
    title: 'UPSC CSE 2026 Age Calculator',
    shortDescription: 'Check the verified CSE 2026 age window by category.',
    route: '/tools/age-calculator/upsc-age-calculator',
    category: 'education',
    searchKeywords: ['upsc age', 'cse 2026', 'exam eligibility age'],
    relatedCalculatorIds: ['age-calculator', 'age-by-dob', 'date-difference'],
    published: true,
    market: { scope: 'country-specific', jurisdictions: ['IN'], rulePeriod: 'UPSC CSE 2026' },
    icon: '🧠',
  },
  {
    id: 'mortgage-calculator',
    title: 'Mortgage Calculator',
    shortDescription: 'Estimate EMI, interest and reducing loan balance.',
    route: '/tools/mortgage-calculator',
    category: 'loan-mortgage',
    searchKeywords: ['mortgage', 'home loan', 'emi', 'amortization'],
    relatedCalculatorIds: ['home-calculator', 'date-difference', 'age-calculator'],
    published: true,
    market: { scope: 'country-specific', jurisdictions: ['IN'], currencies: ['INR'] },
    icon: '🏠',
  },
  {
    id: 'love-calculator',
    title: 'Love Calculator',
    shortDescription: 'Generate a repeatable entertainment-only name score.',
    route: '/tools/love-calculator',
    category: 'everyday-utility',
    searchKeywords: ['love calculator', 'compatibility', 'name score'],
    relatedCalculatorIds: ['days-until', 'age-difference', 'home-calculator'],
    published: true,
    market: { scope: 'global' },
    icon: '💘',
  },
] as const);

export type CalculatorId = string;

// Only the exact implemented allowlist is exposed in QA or an approved batch launch.
const businessDescriptions: Readonly<Record<string, string>> = {
  'stripe-fee': 'Estimate card processing fees, net receipts and required payment amounts.',
  'profit-margin': 'Calculate gross, operating and net profit margins or a target selling price.',
  'markup': 'Calculate markup on cost and the selling price needed for a target markup.',
  'roi': 'Estimate investment return, annualized return and target proceeds.',
  'break-even-roas': 'Calculate advertising return, contribution profit and break-even revenue.',
  'customer-lifetime-value': 'Estimate repeat-purchase or subscription customer lifetime value.',
  'customer-acquisition-cost': 'Calculate acquisition cost per customer and compare acquisition budgets.',
};
export const calculatorRegistry: readonly PublishedCalculatorDefinition[] = [
  ...generalCalculatorRegistry,
  ...(businessToolsEnabled ? businessReleasePreviewCalculators.map(item => ({
    ...item,
    category: item.category as CalculatorCategoryId,
    route: item.proposedCanonicalRoute,
    shortDescription: businessDescriptions[item.id] ?? item.shortDescription.replace(/; implemented locally and not published\.$/, '.'),
    published: true as const,
    lifecycleStatus: 'published' as const,
    implementationStatus: 'implemented' as const,
    ...(businessLaunchEnabled ? {
      editorialReviewStatus: 'approved' as const,
      lastReviewedDate: businessLaunchEvidence[item.id]?.reviewedOn ?? null,
    } : {}),
  })) : []),
];
export const publishedCalculators = calculatorRegistry;

export const retainedLegacyCategorySlugs = new Set(['gk', 'science', 'india']);

export function getCalculatorById(id: CalculatorId) {
  const calculator = calculatorRegistry.find((entry) => entry.id === id);
  if (!calculator) throw new Error(`Unknown calculator: ${id}`);
  return calculator;
}

export function getPublishedCalculatorsByCategory(
  category: CalculatorCategoryId,
) {
  return publishedCalculators.filter(
    (calculator) => calculator.category === category,
  );
}

export const publishedCalculatorCategories = calculatorCategoryDefinitions
  .map((category) => ({
    ...category,
    calculatorCount: getPublishedCalculatorsByCategory(category.id).length,
  }))
  .filter((category) => category.calculatorCount > 0)
  .sort((left, right) => left.displayOrder - right.displayOrder);

export function getCategoryById(id: string) {
  return calculatorCategoryDefinitions.find((category) => category.id === id);
}

export function getCategoryByRouteSlug(slug: string) {
  return publishedCalculatorCategories.find(
    (category) => category.route === `/categories/${slug}`,
  );
}

export function getRelatedCalculators(id: CalculatorId) {
  const calculator = getCalculatorById(id);
  return calculator.relatedCalculatorIds.flatMap((relatedId) => {
    const related = calculatorRegistry.find((entry) => entry.id === relatedId);
    return related?.published ? [related] : [];
  });
}

export function searchCalculators(query: string) {
  return filterCalculatorEntries(publishedCalculators, query);
}

export type CalculatorDirectorySearchResult = {
  kind: 'calculator' | 'category';
  id: string;
  title: string;
  shortDescription: string;
  route: string;
  icon?: string;
};

export function searchCalculatorDirectory(
  query: string,
): CalculatorDirectorySearchResult[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const categories = publishedCalculatorCategories
    .filter(
      (category) =>
        getPublishedCalculatorsByCategory(category.id).length > 0 &&
        [
          category.name,
          category.description,
          category.id,
          ...category.searchKeywords,
        ].some((value) =>
          value.toLowerCase().includes(normalized),
        ),
    )
    .map((category) => ({
      kind: 'category' as const,
      id: category.id,
      title: category.name,
      shortDescription: category.description,
      route: category.route,
      icon: category.icon,
    }));

  const calculators = searchCalculators(query).map((calculator) => ({
    kind: 'calculator' as const,
    id: calculator.id,
    title: calculator.title,
    shortDescription: calculator.shortDescription,
    route: calculator.route,
    icon: calculator.icon,
  }));

  return [...categories, ...calculators];
}

export function validateCalculatorRegistry(): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const routes = new Set<string>();
  const categories = new Set<CalculatorCategoryId>(
    calculatorCategoryDefinitions.map((category) => category.id),
  );

  for (const calculator of calculatorRegistry) {
    if (ids.has(calculator.id)) errors.push(`Duplicate ID: ${calculator.id}`);
    if (calculator.route !== null && routes.has(calculator.route)) {
      errors.push(`Duplicate route: ${calculator.route}`);
    }
    if (!categories.has(calculator.category)) {
      errors.push(`Invalid category for ${calculator.id}: ${calculator.category}`);
    }

    ids.add(calculator.id);
    if (
      calculator.published !==
      (calculator.lifecycleStatus === 'published' &&
        calculator.implementationStatus === 'implemented' &&
        calculator.route !== null)
    ) {
      errors.push(`Inconsistent publication state: ${calculator.id}`);
    }

    if (calculator.route !== null) routes.add(calculator.route);
  }

  for (const calculator of calculatorRegistry) {
    for (const relatedId of calculator.relatedCalculatorIds) {
      if (!ids.has(relatedId)) {
        errors.push(`Invalid related calculator for ${calculator.id}: ${relatedId}`);
      }
      if (relatedId === calculator.id) {
        errors.push(`Calculator cannot relate to itself: ${calculator.id}`);
      }
    }
  }

  return errors;
}
