import type { BusinessHomepageLaunchConfig } from '@/config/businessHomepage';
import type {
  CalculatorClassification,
  PublishedCalculatorDefinition,
} from '@/data/calculatorRegistry';

export type PublicCategoryDefinition = {
  id: string;
  name: string;
  description: string;
  route: string;
  icon: string;
  displayOrder: number;
  classification: CalculatorClassification;
};

export type PublicCategoryGroup = PublicCategoryDefinition & {
  calculators: readonly PublishedCalculatorDefinition[];
  calculatorCount: number;
};

export function groupPublishedCalculators(
  calculators: readonly PublishedCalculatorDefinition[],
  categories: readonly PublicCategoryDefinition[],
  classification?: CalculatorClassification,
): PublicCategoryGroup[] {
  return categories
    .filter(
      (category) =>
        classification === undefined || category.classification === classification,
    )
    .map((category) => {
      const matches = calculators.filter(
        (calculator) => calculator.category === category.id,
      );
      return {
        ...category,
        calculators: matches,
        calculatorCount: matches.length,
      };
    })
    .filter((category) => category.calculatorCount > 0)
    .sort((left, right) => left.displayOrder - right.displayOrder);
}

export function isBusinessDiscoveryEnabled(
  calculators: readonly PublishedCalculatorDefinition[],
  categories: readonly PublicCategoryDefinition[],
  config: BusinessHomepageLaunchConfig,
): boolean {
  const businessCalculators = calculators.filter(
    (calculator) => calculator.classification === 'primary-business',
  );
  const businessCategories = groupPublishedCalculators(
    businessCalculators,
    categories,
    'primary-business',
  );

  return (
    config.launchApproved &&
    businessCalculators.length >= config.minimumPublishedBusinessCalculators &&
    businessCategories.length >= config.minimumPublishedBusinessCategories
  );
}

export function buildPublicDiscoveryModel(
  calculators: readonly PublishedCalculatorDefinition[],
  categories: readonly PublicCategoryDefinition[],
  config: BusinessHomepageLaunchConfig,
) {
  const businessMode = isBusinessDiscoveryEnabled(calculators, categories, config);
  const primaryBusinessGroups = groupPublishedCalculators(
    calculators,
    categories,
    'primary-business',
  );
  const secondaryGeneralGroups = groupPublishedCalculators(
    calculators,
    categories,
    'secondary-general',
  );

  return {
    businessMode,
    primaryBusinessGroups: businessMode ? primaryBusinessGroups : [],
    secondaryGeneralGroups,
    orderedGroups: businessMode
      ? [...primaryBusinessGroups, ...secondaryGeneralGroups]
      : secondaryGeneralGroups,
  };
}
