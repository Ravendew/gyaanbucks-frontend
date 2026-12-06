import { businessHomepageLaunchConfig } from '@/config/businessHomepage';
import {
  getPublishedCalculatorsByCategory,
  publishedCalculatorCategories,
  publishedCalculators,
} from '@/data/calculatorRegistry';
import { buildPublicDiscoveryModel } from '@/lib/publicDiscovery';
import HeaderClient, { type HeaderNavigationGroup } from './HeaderClient';

function toNavigationGroup(
  group: (typeof publishedCalculatorCategories)[number],
): HeaderNavigationGroup {
  return {
    id: group.id,
    name: group.name,
    route: group.route,
    icon: group.icon,
    calculatorCount: group.calculatorCount,
    calculators: getPublishedCalculatorsByCategory(group.id)
      
      .map(({ id, title, route, icon }) => ({ id, title, route, icon })),
  };
}

export default function Header() {
  const discovery = buildPublicDiscoveryModel(
    publishedCalculators,
    publishedCalculatorCategories,
    businessHomepageLaunchConfig,
  );
  const businessGroups = discovery.primaryBusinessGroups.map((group) => ({
    id: group.id,
    name: group.name,
    route: group.route,
    icon: group.icon,
    calculatorCount: group.calculatorCount,
    calculators: group.calculators.map(({ id, title, route, icon }) => ({
      id,
      title,
      route,
      icon,
    })),
  }));
  const generalGroups = publishedCalculatorCategories
    .filter((category) => category.classification === 'secondary-general')
    .map(toNavigationGroup);

  return (
    <HeaderClient
      businessMode={discovery.businessMode}
      businessGroups={businessGroups}
      generalGroups={generalGroups}
    />
  );
}
