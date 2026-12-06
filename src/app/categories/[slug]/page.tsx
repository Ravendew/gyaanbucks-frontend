import { businessUnpublishedPreviewEnabled } from '@/config/localBusinessPreview';
import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import RelatedGuides from '@/components/cms/RelatedGuides';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot/AdSlot';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import { categoryEditorialContent } from '@/data/categoryEditorial';
import {
  getCategoryByRouteSlug,
  getPublishedCalculatorsByCategory,
  publishedCalculatorCategories,
  retainedLegacyCategorySlugs,
} from '@/data/calculatorRegistry';
import { canonicalUrl } from '@/lib/seo';
import styles from './page.module.css';

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [
    ...publishedCalculatorCategories.map(({ route }) => ({
      slug: route.split('/').at(-1) as string,
    })),
    ...Array.from(retainedLegacyCategorySlugs, (slug) => ({ slug })),
  ];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryByRouteSlug(slug);
  const canonical = canonicalUrl(`/categories/${slug}`);

  if (category) {
    return {
      title: `${category.name} - Free Online Calculators`,
      description: `${category.description} Browse ${category.calculatorCount} currently published calculator${category.calculatorCount === 1 ? '' : 's'}.`,
      alternates: { canonical },
      ...(businessUnpublishedPreviewEnabled && category.classification === 'primary-business' ? {robots:{index:false,follow:false}} : {}),
      openGraph: {
        title: `${category.name} - GyaanBucks`,
        description: category.description,
        url: canonical,
        siteName: 'GyaanBucks',
        type: 'website',
      },
    };
  }

  if (retainedLegacyCategorySlugs.has(slug)) {
    return {
      title: 'Legacy Category',
      description: 'A retained legacy GyaanBucks category URL.',
      alternates: { canonical },
      robots: { index: false, follow: true },
    };
  }

  return {};
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategoryByRouteSlug(slug);
  const isRetainedLegacyRoute = retainedLegacyCategorySlugs.has(slug);
  if (!category && !isRetainedLegacyRoute) notFound();

  const calculators = category
    ? getPublishedCalculatorsByCategory(category.id)
    : [];
  const editorial = category ? categoryEditorialContent[category.id] : undefined;
  const relatedCategories = category
    ? publishedCalculatorCategories.filter(({ id, classification }) => id !== category.id && classification === category.classification).slice(0, 4)
    : [];
  const pageName = category?.name ?? 'Legacy Category';
  const pagePath = `/categories/${slug}`;
  const faqSchema = editorial?.faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: editorial.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      }
    : null;

  return (
    <>
      <Header />
      <main className={styles.page} data-category-slug={slug}>
        <div className={styles.breadcrumbWrap}>
          <Breadcrumbs
            schemaId={`category-${slug}-breadcrumb-schema`}
            items={[
              { name: 'Home', path: '/' },
              { name: 'Calculator Categories', path: '/categories' },
              { name: pageName, path: pagePath },
            ]}
          />
        </div>

        <section className={styles.introduction}>
          <div className={styles.introductionCopy}>
            <p className={styles.eyebrow}>{category ? 'Published calculator category' : 'Retained historical route'}</p>
            <h1>{pageName}</h1>
            <p>{category?.description ?? 'This former category URL is retained so historical links continue to resolve. The current website is focused on calculator tools.'}</p>
          </div>
          {category && (
            <div className={styles.categorySummary} role="group" aria-label="Category summary">
              <span aria-hidden="true"><CategoryIcon id={category.id}/></span>
              <strong>{calculators.length}</strong>
              <small>published calculator{calculators.length === 1 ? '' : 's'}</small>
            </div>
          )}
        </section>

        {category ? (
          <div className={styles.content}>
            <section className={styles.toolsSection} aria-labelledby="category-tools-title">
              <div className={styles.sectionHeading}>
                <h2 id="category-tools-title">Available {category.name}</h2>
                <p>Every calculator below is implemented and publicly available.</p>
              </div>
              <div className={styles.calculatorGrid}>
                {calculators.map((calculator) => (
                  <Link key={calculator.id} href={calculator.route} className={styles.calculatorCard} data-category-calculator={calculator.id}>
                    <span className={styles.calculatorIcon} aria-hidden="true"><CategoryIcon id={calculator.category}/></span>
                    <span className={styles.calculatorCopy}>
                      <strong>{calculator.title}</strong>
                      <span>{calculator.shortDescription}</span>
                    </span>
                    <span className={styles.openAction}>Open →</span>
                  </Link>
                ))}
              </div>
            </section>
            <AdSlot placement="category-after-tools" />
            <RelatedGuides calculatorIds={calculators.map(item=>item.id)} />

            {editorial && (
              <section className={styles.guide} aria-labelledby="category-guide-title">
                <div className={styles.sectionHeading}>
                  <h2 id="category-guide-title">Using {category.name}</h2>
                  <p>{editorial.purpose}</p>
                </div>
                <div className={styles.guideGrid}>
                  <article>
                    <h3>Who these tools are for</h3>
                    <p>{editorial.intendedAudience}</p>
                  </article>
                  <article>
                    <h3>Choose a tool</h3>
                    <p>{editorial.selectionGuidance}</p>
                  </article>
                  <article>
                    <h3>Common calculations</h3>
                    <ul>{editorial.commonCalculations.map((item) => <li key={item}>{item}</li>)}</ul>
                  </article>
                  <article className={styles.limitation}>
                    <h3>Important limitations</h3>
                    <p>{editorial.limitations}</p>
                  </article>
                </div>
              </section>
            )}

            <section className={styles.related} aria-labelledby="related-categories-title">
              <div className={styles.sectionHeading}>
                <h2 id="related-categories-title">Explore related categories</h2>
              </div>
              <div className={styles.relatedLinks}>
                {relatedCategories.map((related) => (
                  <Link key={related.id} href={related.route}>
                    <span aria-hidden="true"><CategoryIcon id={related.id}/></span>
                    <span><strong>{related.name}</strong><small>{related.calculatorCount} published</small></span>
                  </Link>
                ))}
              </div>
            </section>

            {editorial && editorial.faqs.length > 0 && (
              <section className={styles.faq} aria-labelledby="category-faq-title">
                <div className={styles.sectionHeading}><h2 id="category-faq-title">{category.name} FAQ</h2></div>
                <div className={styles.faqGrid}>
                  {editorial.faqs.map((faq) => (
                    <article key={faq.question}><h3>{faq.question}</h3><p>{faq.answer}</p></article>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <section className={styles.legacyActions}>
            <Link href="/categories">View Calculator Categories</Link>
            <Link href="/tools">Browse All Calculators</Link>
          </section>
        )}
      </main>
      {faqSchema && (
        <script id={`category-${slug}-faq-schema`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <Footer />
    </>
  );
}
