import Link from 'next/link';
import { businessHomepageLaunchConfig } from '@/config/businessHomepage';
import {
  publishedCalculatorCategories,
  publishedCalculators,
} from '@/data/calculatorRegistry';
import { buildPublicDiscoveryModel } from '@/lib/publicDiscovery';
import styles from './Footer.module.css';

type FooterGroupProps = {
  title: string;
  children: React.ReactNode;
};

function FooterGroup({ title, children }: FooterGroupProps) {
  return (
    <div className={styles.groupSlot}>
      <section className={styles.desktopGroup} aria-label={title}>
        <h2>{title}</h2>
        <nav className={styles.links} aria-label={`${title} footer links`}>{children}</nav>
      </section>
      <details className={styles.mobileGroup}>
        <summary>{title}</summary>
        <nav className={styles.links} aria-label={`${title} footer links`}>{children}</nav>
      </details>
    </div>
  );
}

export default function Footer() {
  const discovery = buildPublicDiscoveryModel(
    publishedCalculators,
    publishedCalculatorCategories,
    businessHomepageLaunchConfig,
  );
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <section className={styles.brand} aria-labelledby="footer-brand-title">
            <Link href="/" className={styles.logo} id="footer-brand-title">
              Gyaan<span>Bucks</span>
            </Link>
            <p>
              {discovery.businessMode
                ? 'Free browser-based calculators for business planning and everyday questions.'
                : 'Free browser-based calculators for age, dates, education, mortgage planning, mathematics and everyday questions.'}
            </p>
            <a className={styles.email} href="mailto:support@gyaanbucks.com">
              support@gyaanbucks.com
            </a>
          </section>

          {discovery.businessMode && (
            <FooterGroup title="Business Calculators">
              {discovery.primaryBusinessGroups.map((category) => (
                <Link key={category.id} href={category.route}>{category.name}</Link>
              ))}
              <Link href="/categories#other-free-calculators">Other Free Calculators</Link>
            </FooterGroup>
          )}

          <FooterGroup title="Explore GyaanBucks">
            <Link href="/tools">All Calculators</Link>
            <Link href="/categories">Calculator Categories</Link>
            {discovery.secondaryGeneralGroups.map((category) => (
              <Link key={category.id} href={category.route}>{category.name}</Link>
            ))}
            <Link href="/#homepage-calculator-title">Basic &amp; Scientific Calculator</Link>
          </FooterGroup>

          <FooterGroup title="About & Resources">
            <Link href="/blog">Guides &amp; Articles</Link>
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact Us</Link>
            <Link href="/editorial-policy">Editorial Policy</Link>
            <Link href="/calculation-methodology">Calculation Methodology</Link>
            <Link href="/corrections-policy">Corrections Policy</Link>
          </FooterGroup>

          <FooterGroup title="Legal & Privacy">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Use</Link>
            <Link href="/disclaimer">Disclaimer</Link>
            <Link href="/cookie-policy">Cookie Policy</Link>
          </FooterGroup>
        </div>

        <div className={styles.bottom}>
          <p>© {year} GyaanBucks</p>
          <p>Calculator results are informational estimates and may not reflect every official rule, fee or individual circumstance.</p>
        </div>
      </div>
    </footer>
  );
}
