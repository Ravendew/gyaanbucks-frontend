import type { Metadata } from 'next';
import { canonicalUrl, SITE_ORIGIN } from '../seo.ts';
import type { SeoMetadataContract } from './contracts.ts';

export function validateSeoMetadata(contract: SeoMetadataContract): string[] {
  const errors: string[] = [];
  if (!contract.title.trim()) errors.push('SEO title is required.');
  if (!contract.description.trim()) errors.push('Meta description is required.');
  if (!contract.openGraphTitle.trim()) errors.push('Open Graph title is required.');
  if (!contract.openGraphDescription.trim()) errors.push('Open Graph description is required.');
  if (!contract.canonicalRoute.startsWith('/tools/business/')) {
    errors.push('Business calculator canonical must use /tools/business/.');
  }
  if (/[?#]/.test(contract.canonicalRoute)) {
    errors.push('Canonical routes cannot contain query strings or fragments.');
  }
  if (contract.socialImagePath && (!contract.socialImagePath.startsWith('/') || /[?#]/.test(contract.socialImagePath))) {
    errors.push('Social image paths must be stable root-relative paths.');
  }
  return errors;
}

export function validateMetadataCollection(contracts: readonly SeoMetadataContract[]): string[] {
  const errors: string[] = [];
  const fields = [
    ['title', (contract: SeoMetadataContract) => contract.title.trim().toLowerCase()],
    ['description', (contract: SeoMetadataContract) => contract.description.trim().toLowerCase()],
    ['canonical', (contract: SeoMetadataContract) => contract.canonicalRoute],
  ] as const;
  for (const [label, select] of fields) {
    const seen = new Set<string>();
    for (const contract of contracts) {
      const value = select(contract);
      if (seen.has(value)) errors.push(`Duplicate metadata ${label}: ${value}.`);
      seen.add(value);
    }
  }
  return errors;
}

export function buildCalculatorMetadata(contract: SeoMetadataContract): Metadata {
  const errors = validateSeoMetadata(contract);
  if (errors.length) throw new TypeError(errors.join(' '));
  const url = canonicalUrl(contract.canonicalRoute);
  const images = contract.socialImagePath ? [canonicalUrl(contract.socialImagePath)] : undefined;
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: contract.title,
    description: contract.description,
    alternates: { canonical: url },
    robots: { index: contract.robots.index, follow: contract.robots.follow },
    openGraph: {
      type: 'website',
      title: contract.openGraphTitle,
      description: contract.openGraphDescription,
      url,
      siteName: 'GyaanBucks',
      images,
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title: contract.openGraphTitle,
      description: contract.openGraphDescription,
      images,
    },
  };
}
