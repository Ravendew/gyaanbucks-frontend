import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import Link from 'next/link';
import type { HomepageCategoryGroup } from '@/lib/homepageDiscovery';
import styles from './HomepageSections.module.css';

type Props = {
  groups: readonly HomepageCategoryGroup[];
  variant: 'business' | 'general';
};

export default function CalculatorDirectory({ groups, variant }: Props) {
  if (groups.length === 0) return null;

  const title = variant === 'business' ? 'Business Calculator Directory' : 'Other Free Calculators';
  const description = variant === 'business'
    ? 'Every link below opens an implemented, published business calculator.'
    : 'Explore the rest of our published age, date, education, mortgage and everyday tools.';
  const headingId = variant === 'business' ? 'business-directory-title' : 'other-calculators-title';

  return (
    <section
      className={variant === 'business' ? styles.section : styles.softSection}
      aria-labelledby={headingId}
      data-homepage-section={`${variant}-directory`}
    >
      <div className={styles.inner}>
        <div className={styles.heading}>
          <h2 id={headingId}>{title}</h2>
          <p>{description}</p>
        </div>
        <div className={styles.directoryGrid}>
          {groups.map((group) => (
            <article key={group.id} className={styles.directoryGroup}>
              <div className={styles.directoryGroupHeader}>
                <span className={styles.icon} aria-hidden="true"><CategoryIcon id={group.id}/></span>
                <h3>{group.name}</h3>
              </div>
              <ul className={styles.linkList}>
                {group.calculators.map((calculator) => (
                  <li key={calculator.id}>
                    <Link href={calculator.route}>{calculator.title}</Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
