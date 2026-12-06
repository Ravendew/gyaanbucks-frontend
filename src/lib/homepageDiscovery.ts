import type { BusinessHomepageLaunchConfig } from '@/config/businessHomepage';
import type {
  CalculatorClassification,
  PublishedCalculatorDefinition,
} from '@/data/calculatorRegistry';
import {
  groupPublishedCalculators,
  isBusinessDiscoveryEnabled,
} from './publicDiscovery.ts';

export type HomepageCategory = {
  id: string;
  name: string;
  description: string;
  route: string;
  icon: string;
  displayOrder: number;
  classification: CalculatorClassification;
};

export type HomepageCategoryGroup = HomepageCategory & {
  calculators: readonly PublishedCalculatorDefinition[];
  calculatorCount: number;
};

export type HomepageDiscoveryModel = {
  businessMode: boolean;
  businessCalculatorCount: number;
  introduction: {
    title: string;
    description: string;
    benefits: readonly string[];
  };
  featuredCalculators: readonly PublishedCalculatorDefinition[];
  businessCategories: readonly HomepageCategoryGroup[];
  businessDirectory: readonly HomepageCategoryGroup[];
  otherCalculatorGroups: readonly HomepageCategoryGroup[];
};

function selectConfiguredCalculators(
  calculators: readonly PublishedCalculatorDefinition[],
  ids: readonly string[],
) {
  const byId = new Map(calculators.map((calculator) => [calculator.id, calculator]));
  return ids.flatMap((id) => {
    const calculator = byId.get(id);
    return calculator ? [calculator] : [];
  });
}

export function buildHomepageDiscoveryModel(
  calculators: readonly PublishedCalculatorDefinition[],
  categories: readonly HomepageCategory[],
  config: BusinessHomepageLaunchConfig,
): HomepageDiscoveryModel {
  const businessCalculators = calculators.filter(
    (calculator) => calculator.classification === 'primary-business',
  );
  const businessCategories = groupPublishedCalculators(
    businessCalculators,
    categories,
    'primary-business',
  );
  const businessMode = isBusinessDiscoveryEnabled(
    calculators,
    categories,
    config,
  );

  const featuredIds = businessMode
    ? config.futureFeaturedBusinessCalculatorIds
    : config.currentFeaturedCalculatorIds;
  const featuredPool = businessMode ? businessCalculators : calculators;
  const featuredCalculators = selectConfiguredCalculators(featuredPool, featuredIds);
  const featuredIdsSet = new Set(featuredCalculators.map(({ id }) => id));

  const generalCalculators = calculators.filter(
    (calculator) =>
      calculator.classification === 'secondary-general' &&
      calculator.id !== 'home-calculator' &&
      (businessMode || !featuredIdsSet.has(calculator.id)),
  );

  return {
    businessMode,
    businessCalculatorCount: businessCalculators.length,
    introduction: businessMode
      ? {
          title: 'Free Online Business Calculators',
          description:
            'Calculate fees, estimate earnings, price your services and make smarter business decisions.',
          benefits: [
            'Free to use',
            'No registration required',
            'Clear calculation methodology',
          ],
        }
      : {
          title: 'Free Online Calculators',
          description:
            'Use practical calculators for mathematics, dates, education, mortgage planning and everyday questions.',
          benefits: [
            'Free to use',
            'No registration required',
            'Works directly in your browser',
          ],
        },
    featuredCalculators,
    businessCategories: businessMode ? businessCategories : [],
    businessDirectory: businessMode ? businessCategories : [],
    otherCalculatorGroups: groupPublishedCalculators(
      generalCalculators,
      categories,
      'secondary-general',
    ),
  };
}
