import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import Link from 'next/link';
import type { HomepageCategoryGroup } from '@/lib/homepageDiscovery';
import styles from './HomepageSections.module.css';

export default function BusinessCategories({ categories }: { categories: readonly HomepageCategoryGroup[] }) {
  if (categories.length === 0) return null;

  return (
    <section
      className={styles.softSection}
      aria-labelledby="business-categories-title"
      data-homepage-section="business-categories"
    >
      <div className={styles.inner}>
        <div className={styles.heading}>
          <h2 id="business-categories-title">Business Calculator Categories</h2>
          <p>Browse published tools by the business question you need to answer.</p>
        </div>
        <div className={styles.categoryGrid}>
          {categories.map((category) => (
            <Link key={category.id} href={category.route} className={styles.categoryCard}>
              <span className={styles.icon} aria-hidden="true"><CategoryIcon id={category.id}/></span>
              <div className={styles.categoryCopy}>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </div>
              <span className={styles.count}>
                {category.calculatorCount} calculator{category.calculatorCount === 1 ? '' : 's'}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
