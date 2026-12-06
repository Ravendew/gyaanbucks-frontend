import { buildBreadcrumbSchema, canonicalUrl, type BreadcrumbItem } from '../seo.ts';
import type { FaqContract } from './contracts.ts';

const forbiddenClaimKeys = new Set([
  'aggregateRating', 'review', 'reviewCount', 'ratingValue', 'award', 'awards', 'offers',
]);

export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (character) => (
    `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`
  ));
}

export function buildCalculatorBreadcrumbData(items: readonly BreadcrumbItem[]) {
  return buildBreadcrumbSchema(items);
}

export function buildCalculatorWebPageData(input: {
  name: string;
  description: string;
  canonicalRoute: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: input.name,
    description: input.description,
    url: canonicalUrl(input.canonicalRoute),
  };
}

export function buildCalculatorApplicationData(input: {
  name: string;
  description: string;
  canonicalRoute: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: input.name,
    description: input.description,
    url: canonicalUrl(input.canonicalRoute),
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any modern web browser',
  };
}

export function buildFaqData(items: readonly FaqContract[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function validateStructuredData(value: unknown): string[] {
  const errors: string[] = [];
  const visit = (current: unknown, path: string): void => {
    if (Array.isArray(current)) {
      current.forEach((item, index) => visit(item, `${path}[${index}]`));
      return;
    }
    if (!current || typeof current !== 'object') return;
    for (const [key, child] of Object.entries(current)) {
      if (forbiddenClaimKeys.has(key)) errors.push(`Unsupported claim field at ${path}.${key}.`);
      visit(child, `${path}.${key}`);
    }
  };
  if (!value || typeof value !== 'object') return ['Structured data must be an object.'];
  const root = value as Record<string, unknown>;
  if (root['@context'] !== 'https://schema.org') errors.push('Structured data must use https://schema.org.');
  if (typeof root['@type'] !== 'string') errors.push('Structured data requires an @type.');
  visit(value, '$');
  return errors;
}
