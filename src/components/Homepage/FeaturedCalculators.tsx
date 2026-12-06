import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import Link from 'next/link';
import type { PublishedCalculatorDefinition } from '@/data/calculatorRegistry';
import styles from './HomepageSections.module.css';

type Props = {
  calculators: readonly PublishedCalculatorDefinition[];
  businessMode: boolean;
};

export default function FeaturedCalculators({ calculators, businessMode }: Props) {
  if (calculators.length === 0) return null;

  return (
    <section
      className={styles.section}
      aria-labelledby="featured-calculators-title"
      data-homepage-section="featured"
    >
      <div className={styles.inner}>
        <div className={styles.heading}>
          <h2 id="featured-calculators-title">Featured Calculators</h2>
          <p>
            {businessMode
              ? 'An editorial selection of published business tools.'
              : 'A practical starting point selected from our currently available calculators.'}
          </p>
        </div>
        <div className={styles.featuredGrid}>
          {calculators.map((calculator) => (
            <Link
              key={calculator.id}
              href={calculator.route}
              className={styles.featuredCard}
              data-homepage-card="featured"
            >
              <span className={styles.icon} aria-hidden="true"><CategoryIcon id={calculator.category}/></span>
              <h3>{calculator.title}</h3>
              <p>{calculator.shortDescription}</p>
              <span className={styles.cardAction}>Open calculator →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
