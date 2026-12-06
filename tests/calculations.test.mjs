import assert from 'node:assert/strict';
import test from 'node:test';
import {
  absoluteCalendarDifference,
  calendarDifference,
  daysUntilNextBirthday,
  isLeapYear,
  parseIsoDate,
  signedDaysBetween,
} from '../src/lib/dateCalculations.ts';
import { calculateMortgage } from '../src/lib/mortgageCalculations.ts';
import { calculateUpsc2026AgeEligibility } from '../src/lib/upscEligibility.ts';
import {
  evaluateMathExpression,
  formatMathResult,
  isSupportedMathInput,
} from '../src/lib/mathExpression.ts';
import {
  calculatorCategoryDefinitions,
  calculatorRegistry,
  getRelatedCalculators,
  publishedCalculatorCategories,
  publishedCalculators,
  searchCalculatorDirectory,
  validateCalculatorRegistry,
} from '../src/data/calculatorRegistry.ts';
import {
  primaryBusinessCategoryDefinitions,
  proposedBusinessCalculators,
  validateBusinessCalculatorPlan,
} from '../src/data/businessCalculatorPlan.ts';
import {
  businessCurrencyDefinitions,
  defaultBusinessCurrency,
  formatBusinessCurrency,
} from '../src/lib/businessStandards.ts';
import { verifiedPlatformFeeRuleSets } from '../src/data/platformFeeRules.ts';
import { isEligibleForFuturePublication } from '../src/config/calculatorPublication.ts';
import { businessHomepageLaunchConfig } from '../src/config/businessHomepage.ts';
import { buildHomepageDiscoveryModel } from '../src/lib/homepageDiscovery.ts';
import { filterCalculatorEntries } from '../src/lib/calculatorSearch.ts';
import { buildPublicDiscoveryModel } from '../src/lib/publicDiscovery.ts';
import { getEnabledAdSlot } from '../src/config/advertising.ts';
import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const date = (value) => {
  const parsed = parseIsoDate(value);
  assert.ok(parsed, `Expected ${value} to be a valid ISO date`);
  return parsed;
};

test('strict ISO parsing rejects impossible dates', () => {
  assert.equal(parseIsoDate('2025-02-29'), null);
  assert.equal(parseIsoDate('2024-02-30'), null);
  assert.equal(parseIsoDate('not-a-date'), null);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(2100), false);
});

test('calendar differences handle month ends and identical dates', () => {
  assert.deepEqual(calendarDifference(date('2024-01-31'), date('2024-02-29')), {
    years: 0,
    months: 1,
    days: 0,
    totalDays: 29,
  });
  assert.deepEqual(calendarDifference(date('2024-02-29'), date('2025-02-28')), {
    years: 1,
    months: 0,
    days: 0,
    totalDays: 365,
  });
  assert.deepEqual(calendarDifference(date('2026-06-15'), date('2026-06-15')), {
    years: 0,
    months: 0,
    days: 0,
    totalDays: 0,
  });
  assert.equal(calendarDifference(date('2026-06-16'), date('2026-06-15')), null);
});

test('day differences use calendar days and remain DST independent', () => {
  assert.equal(signedDaysBetween(date('2026-03-08'), date('2026-03-09')), 1);
  assert.equal(signedDaysBetween(date('2026-11-01'), date('2026-11-02')), 1);
  assert.equal(signedDaysBetween(date('2026-01-02'), date('2026-01-01')), -1);
  assert.equal(absoluteCalendarDifference(date('2026-01-02'), date('2026-01-01')).totalDays, 1);
});

test('next birthday handles leap-day birthdays without negative results', () => {
  assert.equal(daysUntilNextBirthday(date('2000-02-29'), date('2026-02-28')), 0);
  assert.equal(daysUntilNextBirthday(date('2000-02-29'), date('2026-03-01')), 364);
});

test('UPSC CSE 2026 uses exclusive upper-age boundaries and cumulative relaxations', () => {
  assert.equal(calculateUpsc2026AgeEligibility('1994-08-02', 'general')?.eligibleByAge, true);
  assert.equal(calculateUpsc2026AgeEligibility('1994-08-01', 'general')?.eligibleByAge, false);
  assert.equal(calculateUpsc2026AgeEligibility('2005-08-01', 'general')?.eligibleByAge, true);
  assert.equal(calculateUpsc2026AgeEligibility('2005-08-02', 'general')?.eligibleByAge, false);
  assert.equal(calculateUpsc2026AgeEligibility('1981-08-02', 'pwbd-obc')?.eligibleByAge, true);
  assert.equal(calculateUpsc2026AgeEligibility('1979-08-02', 'pwbd-scst')?.eligibleByAge, true);
});

test('mortgage schedule is reducing-balance and closes exactly', () => {
  const result = calculateMortgage(6_000_000, 1_000_000, 8.5, 20);
  assert.ok(result);
  assert.ok(result.schedule[11].balance < 5_000_000);
  assert.ok(result.schedule[11].balance > 4_900_000);
  assert.equal(result.schedule.at(-1)?.balance, 0);
  assert.ok(
    Math.abs(result.totalPayment - (result.principal + result.totalInterest)) < 0.001,
  );
});

test('zero-interest mortgage adjusts the final payment for rounding', () => {
  const result = calculateMortgage(100_000, 0, 0, 1);
  assert.ok(result);
  assert.equal(result.monthlyPayment, 8_333.33);
  assert.equal(result.schedule.at(-1)?.payment, 8_333.37);
  assert.equal(result.schedule.at(-1)?.balance, 0);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.totalPayment, 100_000);
});

test('safe math evaluator applies precedence, parentheses and decimals', () => {
  assert.equal(evaluateMathExpression('2+3×4'), 14);
  assert.equal(evaluateMathExpression('(2+3)×4'), 20);
  assert.equal(evaluateMathExpression('0.1+0.2'), 0.30000000000000004);
  assert.equal(formatMathResult(evaluateMathExpression('0.1+0.2')), '0.3');
  assert.equal(evaluateMathExpression('2^3^2'), 512);
});

test('safe math evaluator handles percentages and scientific functions', () => {
  assert.equal(evaluateMathExpression('50%'), 0.5);
  assert.equal(evaluateMathExpression('200×10%'), 20);
  assert.equal(formatMathResult(evaluateMathExpression('sin(30)', 'degrees')), '0.5');
  assert.equal(formatMathResult(evaluateMathExpression('sin(pi/2)', 'radians')), '1');
  assert.equal(evaluateMathExpression('sqrt(81)+3^2'), 18);
});

test('safe math evaluator rejects unsafe and invalid expressions', () => {
  assert.throws(() => evaluateMathExpression('1/0'));
  assert.throws(() => evaluateMathExpression('tan(90)', 'degrees'));
  assert.throws(() => evaluateMathExpression('sqrt(-1)'));
  assert.throws(() => evaluateMathExpression('2+'));
  assert.throws(() => evaluateMathExpression('globalThis.alert(1)'));
  assert.throws(() => evaluateMathExpression('Function("return 1")()'));
});

test('calculator input accepts supported expressions and rejects unsafe paste text', () => {
  assert.equal(isSupportedMathInput('sqrt(81) + 3^2'), true);
  assert.equal(isSupportedMathInput('sin(30) × 2'), true);
  assert.equal(isSupportedMathInput('alert(1);'), false);
  assert.equal(isSupportedMathInput('1'.repeat(201)), false);
});

test('calculator registry is valid and every published route is implemented', async () => {
  assert.deepEqual(validateCalculatorRegistry(), []);
  assert.equal(new Set(calculatorRegistry.map(({ id }) => id)).size, calculatorRegistry.length);
  assert.equal(
    new Set(calculatorRegistry.map(({ route }) => route)).size,
    calculatorRegistry.length,
  );

  for (const calculator of calculatorRegistry.filter(({ published }) => published)) {
    const pagePath = calculator.route === '/'
      ? '../src/app/page.tsx'
      : `../src/app${calculator.route}/page.tsx`;
    await access(fileURLToPath(new URL(pagePath, import.meta.url)));
  }
});

test('calculator directory search handles keywords, categories and partial case-insensitive matches', () => {
  assert(
    searchCalculatorDirectory('mort').some(
      ({ id, kind }) => id === 'mortgage-calculator' && kind === 'calculator',
    ),
  );
  assert(
    searchCalculatorDirectory('LoAn').some(
      ({ id, kind, route }) =>
        id === 'loan-mortgage' && kind === 'category' && route === '/categories/finance',
    ),
  );
  assert(
    searchCalculatorDirectory('admission').some(
      ({ id }) => id === 'school-admission-age',
    ),
  );
  assert.deepEqual(searchCalculatorDirectory(''), []);
});

test('global category architecture exposes exactly 12 definitions and only non-empty categories', () => {
  assert.equal(calculatorCategoryDefinitions.length, 12);
  assert.deepEqual(
    calculatorCategoryDefinitions.map(({ displayOrder }) => displayOrder),
    Array.from({ length: 12 }, (_, index) => index + 1),
  );
  assert.equal(publishedCalculatorCategories.length, 5);
  assert(publishedCalculatorCategories.every(({ calculatorCount }) => calculatorCount > 0));
});

test('advertising is disabled without configured slot IDs', () => {
  assert.equal(getEnabledAdSlot('homepage-after-calculator'), null);
  assert.equal(getEnabledAdSlot('calculator-after-results'), null);
  assert.equal(getEnabledAdSlot('directory-after-groups'), null);
  assert.equal(getEnabledAdSlot('categories-after-grid'), null);
  assert.equal(getEnabledAdSlot('category-after-tools'), null);
});

test('directory filtering uses the shared published-calculator matcher', () => {
  assert.deepEqual(
    filterCalculatorEntries(publishedCalculators, 'MORT').map(({ id }) => id),
    ['mortgage-calculator'],
  );
  assert(
    filterCalculatorEntries(publishedCalculators, 'birthday').some(
      ({ id }) => id === 'age-calculator',
    ),
  );
  assert.deepEqual(
    filterCalculatorEntries(publishedCalculators, '', 'education').map(({ id }) => id),
    ['school-admission-age', 'upsc-age'],
  );
  assert.equal(filterCalculatorEntries(publishedCalculators, 'not-a-real-tool').length, 0);
  assert.equal(filterCalculatorEntries(publishedCalculators, '').length, 11);
});

test('public discovery exposes only five non-empty general categories in current mode', () => {
  const discovery = buildPublicDiscoveryModel(
    publishedCalculators,
    publishedCalculatorCategories,
    businessHomepageLaunchConfig,
  );

  assert.equal(discovery.businessMode, false);
  assert.deepEqual(discovery.primaryBusinessGroups, []);
  assert.deepEqual(
    Object.fromEntries(
      discovery.secondaryGeneralGroups.map(({ id, calculatorCount }) => [id, calculatorCount]),
    ),
    {
      'loan-mortgage': 1,
      math: 1,
      'age-date-time': 6,
      education: 2,
      'everyday-utility': 1,
    },
  );
  assert.equal(
    discovery.orderedGroups.flatMap(({ calculators }) => calculators).length,
    11,
  );
});

test('business roadmap contains exactly four unpublished categories and 56 unique proposals', () => {
  assert.equal(primaryBusinessCategoryDefinitions.length, 4);
  assert.equal(proposedBusinessCalculators.length, 56);
  assert.equal(new Set(proposedBusinessCalculators.map(({ id }) => id)).size, 56);
  assert.equal(
    new Set(proposedBusinessCalculators.map(({ proposedCanonicalRoute }) => proposedCanonicalRoute)).size,
    56,
  );

  for (const category of primaryBusinessCategoryDefinitions) {
    assert.equal(category.classification, 'primary-business');
    assert.equal(category.published, false);
    assert.equal(
      proposedBusinessCalculators.filter(({ category: id }) => id === category.id).length,
      category.id === 'creator-economy' ? 14 : category.id === 'ecommerce-saas' ? 16 : 13,
    );
  }
});

test('planned business calculators cannot leak into public discovery or route inventory', async () => {
  const publicRoutes = publishedCalculators.map(({ route }) => route);
  const publicIds = publishedCalculators.map(({ id }) => id);
  const existingCategoryRoutes = calculatorCategoryDefinitions.map(({ route }) => route);

  assert.deepEqual(
    validateBusinessCalculatorPlan(publicRoutes, publicIds, existingCategoryRoutes),
    [],
  );
  assert.equal(publishedCalculators.length, 11);
  assert.equal(publishedCalculatorCategories.length, 5);
  assert.deepEqual(
    Object.fromEntries(
      publishedCalculatorCategories.map(({ id, calculatorCount }) => [id, calculatorCount]),
    ),
    {
      'loan-mortgage': 1,
      math: 1,
      'age-date-time': 6,
      education: 2,
      'everyday-utility': 1,
    },
  );
  assert.equal(searchCalculatorDirectory('Stripe Fee Calculator').some(({ id }) => id === 'stripe-fee'), false);
  assert.equal(searchCalculatorDirectory('Creator Economy').some(({ id }) => id === 'creator-economy'), false);

  for (const calculator of proposedBusinessCalculators) {
    assert.equal(calculator.published, false);
    assert.equal(calculator.route, null);
    assert.equal(calculator.lifecycleStatus, ['stripe-fee','paypal-goods-services-fee','ebay-seller-fee-profit','etsy-fee-profit','shopify-profit-margin','depop-fee','amazon-fba-fee-profit','youtube-money-rpm-earnings','tiktok-creator-rewards','instagram-engagement-rate','influencer-engagement-rate','tiktok-engagement-rate','instagram-money-sponsorship','profit-margin','markup','roi','break-even-roas','customer-lifetime-value','customer-acquisition-cost'].includes(calculator.id) ? 'awaiting-editorial-review' : 'planned');
    assert.equal(calculator.implementationStatus, ['stripe-fee','paypal-goods-services-fee','ebay-seller-fee-profit','etsy-fee-profit','shopify-profit-margin','depop-fee','amazon-fba-fee-profit','youtube-money-rpm-earnings','tiktok-creator-rewards','instagram-engagement-rate','influencer-engagement-rate','tiktok-engagement-rate','instagram-money-sponsorship','profit-margin','markup','roi','break-even-roas','customer-lifetime-value','customer-acquisition-cost'].includes(calculator.id) ? 'implemented' : 'not-implemented');
    assert.equal(isEligibleForFuturePublication(calculator), false);
    const pagePath = `../src/app${calculator.proposedCanonicalRoute}/page.tsx`;
    await assert.rejects(access(fileURLToPath(new URL(pagePath, import.meta.url))));
  }
});

test('retained public routes and related calculators remain published-only', () => {
  assert.deepEqual(
    publishedCalculators.map(({ route }) => route),
    [
      '/',
      '/tools/age-calculator',
      '/tools/age-calculator/age-by-dob',
      '/tools/age-calculator/age-difference-calculator',
      '/tools/age-calculator/age-in-days',
      '/tools/age-calculator/date-difference-calculator',
      '/tools/age-calculator/days-until-calculator',
      '/tools/age-calculator/school-admission-age-calculator',
      '/tools/age-calculator/upsc-age-calculator',
      '/tools/mortgage-calculator',
      '/tools/love-calculator',
    ],
  );
  for (const calculator of publishedCalculators) {
    assert(getRelatedCalculators(calculator.id).every(({ published }) => published));
  }
});

test('business currency and fee-rule foundations contain no invented rates', () => {
  assert.equal(defaultBusinessCurrency, 'USD');
  assert.deepEqual(Object.keys(businessCurrencyDefinitions), ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'INR']);
  assert.equal(formatBusinessCurrency(1234.5, 'USD', 'en-US'), '$1,234.50');
  assert.equal(formatBusinessCurrency(1234.5, 'INR', 'en-IN'), '₹1,234.50');
  assert.equal(verifiedPlatformFeeRuleSets.filter(r => r.platformId === 'stripe').length, 13);
  assert.equal(verifiedPlatformFeeRuleSets.filter(r => r.platformId === 'paypal').length, 15);
  assert.equal(verifiedPlatformFeeRuleSets.length, 73);
  assert(verifiedPlatformFeeRuleSets.every(({ platformId }) => ['stripe','paypal','ebay','etsy','shopify','depop','amazon'].includes(platformId)));
  assert(proposedBusinessCalculators.every(({ featureMatrix }) => featureMatrix !== null));
});

test('current homepage hides all business discovery until explicit launch approval', () => {
  const model = buildHomepageDiscoveryModel(
    publishedCalculators,
    publishedCalculatorCategories,
    businessHomepageLaunchConfig,
  );

  assert.equal(model.businessMode, false);
  assert.equal(model.introduction.title, 'Free Online Calculators');
  assert.deepEqual(model.businessCategories, []);
  assert.deepEqual(model.businessDirectory, []);
  assert.deepEqual(
    model.featuredCalculators.map(({ id }) => id),
    businessHomepageLaunchConfig.currentFeaturedCalculatorIds,
  );
  assert.equal(
    model.otherCalculatorGroups.flatMap(({ calculators }) => calculators).length,
    6,
  );
});

test('future business homepage requires approval, sufficient published tools and four non-empty categories', () => {
  const categoryIds = [
    'platform-marketplace-fees',
    'freelancer-business',
    'creator-economy',
    'ecommerce-saas',
  ];
  const categories = categoryIds.map((id, index) => ({
    id,
    name: `Fixture category ${index + 1}`,
    description: 'Isolated test fixture category.',
    route: `/fixture-categories/${id}`,
    icon: '□',
    displayOrder: index + 1,
    classification: 'primary-business',
  }));
  const fixtureIds = [
    ...businessHomepageLaunchConfig.futureFeaturedBusinessCalculatorIds,
    'fixture-business-seven',
    'fixture-business-eight',
  ];
  const businessFixtures = fixtureIds.map((id, index) => ({
    ...publishedCalculators[0],
    id,
    title: `Fixture calculator ${index + 1}`,
    route: `/fixture-tools/${id}`,
    proposedCanonicalRoute: `/fixture-tools/${id}`,
    category: categoryIds[index % categoryIds.length],
    classification: 'primary-business',
  }));
  const model = buildHomepageDiscoveryModel(
    [...publishedCalculators, ...businessFixtures],
    [...publishedCalculatorCategories, ...categories],
    { ...businessHomepageLaunchConfig, launchApproved: true },
  );

  assert.equal(model.businessMode, true);
  assert.equal(model.introduction.title, 'Free Online Business Calculators');
  assert.equal(model.featuredCalculators.length, 6);
  assert.equal(model.businessCategories.length, 4);
  assert.equal(model.businessDirectory.length, 4);
  assert(model.businessCategories.every(({ calculatorCount }) => calculatorCount === 2));
  assert.equal(
    model.otherCalculatorGroups.flatMap(({ calculators }) => calculators).length,
    10,
  );
});
