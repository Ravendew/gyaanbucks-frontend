import { businessLaunchEnabled } from '@/config/localBusinessPreview';
import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import Link from 'next/link';
import { publishedCalculators, getCategoryById } from '@/data/calculatorRegistry';
import type { ReactNode } from 'react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import AdSlot from '@/components/AdSlot/AdSlot';
import type { AdPlacement } from '@/config/advertising';
import type { BreadcrumbItem } from '@/lib/seo';
import styles from './CalculatorPageLayout.module.css';

type CalculatorPageLayoutProps = {
  title: string;
  description: string;
  breadcrumbs: readonly BreadcrumbItem[];
  schemaId: string;
  calculator: ReactNode;
  result: ReactNode;
  breakdown?: ReactNode;
  resultActions?: ReactNode;
  comparison?: ReactNode;
  tableOfContents?: ReactNode;
  relatedCalculators?: ReactNode;
  relatedGuides?: ReactNode;
  educationalContent?: ReactNode;
  reviewedLabel?: string;
  adPlacements?: {
    afterPrimary?: AdPlacement;
    afterBreakdown?: AdPlacement;
    contentInline?: AdPlacement;
    sidebar?: AdPlacement;
  };
};

export function CalculatorPageLayout({
  title,
  description,
  breadcrumbs,
  schemaId,
  calculator,
  result,
  breakdown,
  resultActions,
  comparison,
  tableOfContents,
  relatedCalculators,
  relatedGuides,
  educationalContent,
  reviewedLabel,
  adPlacements,
}: CalculatorPageLayoutProps) {
  const current = publishedCalculators.find(item => item.route === breadcrumbs.at(-1)?.path);
  const publishedReviewLabel = businessLaunchEnabled && current?.classification === 'primary-business' && current.lastReviewedDate ? `Editorial review: ${current.lastReviewedDate}` : reviewedLabel;
  const category = current ? getCategoryById(current.category) : undefined;
  const related = current?.relatedCalculatorIds.flatMap(id => publishedCalculators.filter(item => item.id === id)) ?? [];
  const effectiveBreadcrumbs = category && current ? [{name:'Home',path:'/'},{name:'All Calculators',path:'/tools'},{name:category.name,path:category.route},{name:current.title,path:current.route}] : breadcrumbs;
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.container}>
          <Breadcrumbs items={effectiveBreadcrumbs} schemaId={schemaId} />
          <header className={styles.intro}>
            <h1>{title}</h1>
            <p>{description}</p>
            {publishedReviewLabel && <p className={styles.reviewed}>{publishedReviewLabel}</p>}
          </header>

          {tableOfContents && <div className={styles.toc}>{tableOfContents}</div>}

          <div className={styles.calculatorGrid}>
            <div className={styles.inputColumn}>{calculator}</div>
            <div className={styles.resultColumn}>
              {result}
              {breakdown}
              {adPlacements?.afterBreakdown && <AdSlot placement={adPlacements.afterBreakdown} />}
              {resultActions}
            </div>
          </div>

          {adPlacements?.afterPrimary && <AdSlot placement={adPlacements.afterPrimary} />}
          {comparison && <section className={styles.fullWidth}>{comparison}</section>}

          <div className={styles.supportingGrid}>
            {educationalContent && (
              <article className={styles.educational}>
                {educationalContent}
                {adPlacements?.contentInline && <AdSlot placement={adPlacements.contentInline} />}
              </article>
            )}
            {(relatedCalculators || related.length > 0 || relatedGuides || adPlacements?.sidebar) && (
              <aside className={styles.related}>
                {relatedCalculators ?? (related.length > 0 ? <nav className={styles.relatedPanel} aria-label="Related calculators"><h2>Related calculators</h2><p>Explore tools for your next calculation.</p>{related.map(item => <Link className={styles.relatedCard} key={item.id} href={item.route}><span className={styles.relatedIcon}><CategoryIcon id={item.category}/></span><span><strong>{item.title}</strong><small>{item.shortDescription}</small></span><span aria-hidden="true">→</span></Link>)}</nav> : null)}
                {category && <nav className={styles.relatedPanel} aria-label="Calculator category"><h2>Explore this category</h2><Link className={styles.relatedCard} href={category.route}><span className={styles.relatedIcon}><CategoryIcon id={category.id}/></span><span><strong>{category.name}</strong><small>Browse all calculators</small></span><span aria-hidden="true">→</span></Link></nav>}
                {relatedGuides}
                {adPlacements?.sidebar && <AdSlot placement={adPlacements.sidebar} />}
              </aside>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
