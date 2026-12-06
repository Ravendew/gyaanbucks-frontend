import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import type { Metadata } from 'next';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot/AdSlot';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import { businessHomepageLaunchConfig } from '@/config/businessHomepage';
import {
  publishedCalculatorCategories,
  publishedCalculators,
} from '@/data/calculatorRegistry';
import { buildPublicDiscoveryModel, type PublicCategoryGroup } from '@/lib/publicDiscovery';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Calculator Categories - Browse Published Tools',
  description:
    'Browse working GyaanBucks calculators by category with accurate published tool counts.',
  alternates: { canonical: 'https://gyaanbucks.com/categories' },
};

function CategoryGrid({
  groups,
  heading,
  description,
  sectionId,
}: {
  groups: readonly PublicCategoryGroup[];
  heading: string;
  description: string;
  sectionId: string;
}) {
  if (groups.length === 0) return null;

  return (
    <section className={styles.categorySection} id={sectionId} aria-labelledby={`${sectionId}-title`}>
      <div className={styles.sectionHeading}>
        <h2 id={`${sectionId}-title`}>{heading}</h2>
        <p>{description}</p>
      </div>
      <div className={styles.grid}>
        {groups.map((category) => (
          <Link key={category.id} href={category.route} className={styles.card} data-category-card={category.id}>
            <span className={styles.icon} aria-hidden="true"><CategoryIcon id={category.id}/></span>
            <span className={styles.cardCopy}>
              <strong>{category.name}</strong>
              <span>{category.description}</span>
            </span>
            <span className={styles.count}>
              {category.calculatorCount} calculator{category.calculatorCount === 1 ? '' : 's'}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function CategoriesPage() {
  const discovery = buildPublicDiscoveryModel(
    publishedCalculators,
    publishedCalculatorCategories,
    businessHomepageLaunchConfig,
  );

  return (
    <>
      <Header />
      <main className={styles.page} data-categories-mode={discovery.businessMode ? 'business' : 'general'}>
        <div className={styles.breadcrumbWrap}>
          <Breadcrumbs
            schemaId="categories-breadcrumb-schema"
            items={[
              { name: 'Home', path: '/' },
              { name: 'Calculator Categories', path: '/categories' },
            ]}
          />
        </div>
        <section className={styles.introduction}>
          <p className={styles.eyebrow}>Published categories</p>
          <h1>Calculator Categories</h1>
          <p>
            Explore {publishedCalculatorCategories.length} categories containing{' '}
            {publishedCalculators.length} currently available calculators. Empty and planned categories are not shown.
          </p>
        </section>

        <div className={styles.content}>
          <CategoryGrid
            groups={discovery.primaryBusinessGroups}
            heading="Business Calculator Categories"
            description="Published tools for marketplace sellers, freelancers, creators and online businesses."
            sectionId="business-calculator-categories"
          />
          <CategoryGrid
            groups={discovery.secondaryGeneralGroups}
            heading={discovery.businessMode ? 'Other Free Calculators' : 'Published Calculator Categories'}
            description="Choose a category to see every working calculator currently available in that group."
            sectionId="other-free-calculators"
          />
        </div>
        <AdSlot placement="categories-after-grid" />
      </main>
      <Footer />
    </>
  );
}
