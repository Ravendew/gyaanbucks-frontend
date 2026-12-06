import { businessUnpublishedPreviewEnabled } from '@/config/localBusinessPreview';
import type { MetadataRoute } from 'next';
import {
  publishedCalculatorCategories,
  publishedCalculators,
} from '@/data/calculatorRegistry';
import { canonicalUrl } from '@/lib/seo';
import { getPublishedPosts } from '@/lib/cms/queries';

const staticPaths = [
  '/',
  '/about',
  '/calculation-methodology',
  '/categories',
  '/contact',
  '/cookie-policy',
  '/corrections-policy',
  '/disclaimer',
  '/editorial-policy',
  '/how-it-works',
  '/privacy',
  '/terms',
  '/tools',
];

const indexablePaths = Array.from(
  new Set([
    ...staticPaths,
    ...publishedCalculators.filter(item=>!businessUnpublishedPreviewEnabled||item.classification==='secondary-general').map(({ route }) => route),
    ...publishedCalculatorCategories.filter(item=>!businessUnpublishedPreviewEnabled||item.classification==='secondary-general').map(({ route }) => route),
  ]),
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogPosts = await getPublishedPosts(1000, 0, true);
  for (let offset = 1000; blogPosts.length === offset && offset < 24000; offset += 1000) {
    blogPosts.push(...await getPublishedPosts(1000, offset, true));
  }
  return [...indexablePaths.map((path) => ({
    url: canonicalUrl(path || '/'),
    changeFrequency: path === '/' || path === '/tools' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/tools' ? 0.9 : path.startsWith('/tools/') ? 0.8 : 0.7,
  } as const)), ...(blogPosts.length ? [{url:canonicalUrl('/blog'),changeFrequency:'weekly' as const,priority:0.7}] : []), ...blogPosts.map(post => ({
    url: canonicalUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.updated_at ?? post.published_at),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  })), ...Array.from(new Set(blogPosts.flatMap(post=>post.category_slug?[post.category_slug]:[]))).map(slug=>({url:canonicalUrl(`/blog/category/${slug}`),changeFrequency:'weekly' as const,priority:0.6}))];
}
