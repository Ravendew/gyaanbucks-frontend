import Link from 'next/link';
import type { ReactNode } from 'react';
import type { CalculatorSourceReference } from './types';
import styles from './CalculatorContent.module.css';

type CalculatorSectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

export function CalculatorSection({ id, title, children }: CalculatorSectionProps) {
  return (
    <section id={id} className={styles.section}>
      <h2>{title}</h2>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

export function FormulaPanel({ children }: { children: ReactNode }) {
  return <div className={styles.formula}>{children}</div>;
}

export function AssumptionsPanel({
  title = 'Assumptions and limitations',
  items,
}: {
  title?: string;
  items: readonly string[];
}) {
  if (!items.length) return null;
  return (
    <aside className={styles.assumptions} aria-label={title}>
      <h3>{title}</h3>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </aside>
  );
}

export function SourceReferences({ sources }: { sources: readonly CalculatorSourceReference[] }) {
  if (!sources.length) return null;
  return (
    <section className={styles.references} aria-labelledby="source-references-title">
      <h2 id="source-references-title">Official source references</h2>
      <ul>
        {sources.map((source) => (
          <li key={`${source.title}-${source.url}`}>
            <a href={source.url} rel="noopener noreferrer">{source.title}</a>
            <dl>
              <div><dt>Jurisdiction</dt><dd>{source.jurisdiction}</dd></div>
              {source.effectiveDate && <div><dt>Effective</dt><dd>{source.effectiveDate}</dd></div>}
              {source.lastVerifiedDate && <div><dt>Verified</dt><dd>{source.lastVerifiedDate}</dd></div>}
            </dl>
            {source.notes && <p>{source.notes}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CalculatorFAQ({
  items,
}: {
  items: readonly { question: string; answer: ReactNode }[];
}) {
  if (!items.length) return null;
  return (
    <section className={styles.faq} aria-labelledby="calculator-faq-title">
      <h2 id="calculator-faq-title">Frequently asked questions</h2>
      {items.map((item) => (
        <details key={item.question}>
          <summary>{item.question}</summary>
          <div>{item.answer}</div>
        </details>
      ))}
    </section>
  );
}

export function RelatedCalculators({
  links,
}: {
  links: readonly { title: string; description?: string; href: string }[];
}) {
  if (!links.length) return null;
  return (
    <nav className={styles.related} aria-labelledby="related-calculators-title">
      <h2 id="related-calculators-title">Related calculators</h2>
      {links.map((link) => (
        <Link key={link.href} href={link.href}>
          <strong>{link.title}</strong>
          {link.description && <span>{link.description}</span>}
        </Link>
      ))}
    </nav>
  );
}

export function TableOfContents({
  links,
}: {
  links: readonly { id: string; label: string }[];
}) {
  if (!links.length) return null;
  return (
    <nav className={styles.toc} aria-label="On this calculator page">
      <strong>On this page</strong>
      <ul>{links.map((link) => <li key={link.id}><a href={`#${link.id}`}>{link.label}</a></li>)}</ul>
    </nav>
  );
}
