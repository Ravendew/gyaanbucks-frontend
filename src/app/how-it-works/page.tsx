import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'How GyaanBucks Calculators Work',
  description: 'Understand how to use GyaanBucks browser-based calculators.',
  alternates: { canonical: 'https://gyaanbucks.com/how-it-works' },
};

const steps = [
  { number: '01', title: 'Choose a Calculator', text: 'Open a working calculator from the tools directory.', icon: '🧮' },
  { number: '02', title: 'Enter Your Values', text: 'Provide the dates or numbers requested by that calculator.', icon: '⌨️' },
  { number: '03', title: 'Calculate', text: 'The browser applies the calculator logic without requiring an account.', icon: '✓' },
  { number: '04', title: 'Review the Scope', text: 'Read the explanation and verify official rules when a decision depends on them.', icon: '📘' },
];

export default function HowItWorksPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className="container">
            <div className={styles.heroGrid}>
              <div className={styles.heroContent}>
                <span className={styles.badge}>How GyaanBucks Works</span>
                <h1 className={styles.title}>Calculate in four straightforward steps.</h1>
                <p className={styles.description}>
                  GyaanBucks provides browser-based tools without requiring an
                  account.
                </p>
                <div className={styles.heroActions}>
                  <Link className={styles.primaryButton} href="/tools">Browse Calculators</Link>
                  <Link className={styles.secondaryButton} href="/about">About the Site</Link>
                </div>
              </div>
              <div className={styles.heroCard}>
                <div className={styles.compassIcon}>🧭</div>
                <h2>Clear inputs. Clear results.</h2>
                <p>Each calculator explains what it computes and any important limitations. For example, use the date tools to compare calendar dates or the mortgage tool to explore how a different interest rate changes an estimated monthly payment.</p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.stepsSection}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <span>Simple Process</span>
              <h2>From question to result</h2>
            </div>
            <div className={styles.stepsGrid}>
              {steps.map((step) => (
                <div className={styles.stepCard} key={step.number}>
                  <div className={styles.stepTop}>
                    <span className={styles.stepNumber}>{step.number}</span>
                    <span className={styles.stepIcon}>{step.icon}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      <section className="container"><h2>Before you rely on a result</h2><p>Check the units, dates and assumptions. For rule-based tools, confirm the applicable official notice or provider terms. Our <Link href="/calculation-methodology">calculation methodology</Link> explains why results can differ from an official statement.</p></section></main>
      <Footer />
    </>
  );
}
