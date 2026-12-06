import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = 'https://gyaanbucks.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/blog-media/'],
        disallow: ['/api/', '/admin/', '/auth/', '/profile/'],
      },
      {
        userAgent: 'facebookexternalhit',
        allow: '/',
      },
      {
        userAgent: 'Facebot',
        allow: '/',
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
