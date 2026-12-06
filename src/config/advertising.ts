export type AdPlacement =
  | 'homepage-after-featured'
  | 'homepage-between-sections'
  | 'homepage-after-calculator'
  | 'directory-after-groups'
  | 'categories-after-grid'
  | 'category-after-tools'
  | 'calculator-after-results'
  | 'editorial-sidebar'
  | 'content-inline';

export const advertisingConfig = {
  enabled: false,
  publisherId: 'ca-pub-8704654190887620', // preserved for future certified CMP integration
  requireConsent: true,
  reserveSpaceWhenEnabled: true,
  slots: {
    'homepage-after-featured': null,
    'homepage-between-sections': null,
    'homepage-after-calculator': null,
    'directory-after-groups': null,
    'categories-after-grid': null,
    'category-after-tools': null,
    'calculator-after-results': null,
    'editorial-sidebar': null,
    'content-inline': null,
  } satisfies Record<AdPlacement, string | null>,
} as const;

export function getEnabledAdSlot(placement: AdPlacement): string | null {
  if (!advertisingConfig.enabled) return null;
  return advertisingConfig.slots[placement];
}
