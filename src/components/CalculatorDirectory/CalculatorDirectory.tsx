'use client';

import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import type { PublishedCalculatorDefinition } from '@/data/calculatorRegistry';
import { filterCalculatorEntries } from '@/lib/calculatorSearch';
import type { PublicCategoryGroup } from '@/lib/publicDiscovery';
import styles from './CalculatorDirectory.module.css';

type Props = {
  calculators: readonly PublishedCalculatorDefinition[];
  groups: readonly PublicCategoryGroup[];
};

export default function CalculatorDirectory({ calculators, groups }: Props) {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const inputRef = useRef<HTMLInputElement>(null);
  const filtered = useMemo(
    () => filterCalculatorEntries(calculators, query, categoryId),
    [calculators, categoryId, query],
  );
  const visibleGroups = groups
    .map((group) => ({
      ...group,
      calculators: filtered.filter(
        (calculator) => calculator.category === group.id,
      ),
    }))
    .filter((group) => group.calculators.length > 0);
  const hasFilters = query.trim().length > 0 || categoryId !== 'all';

  const reset = () => {
    setQuery('');
    setCategoryId('all');
    inputRef.current?.focus();
  };

  return (
    <section className={styles.directory} aria-labelledby="directory-title">
      <div className={styles.headingRow}>
        <div>
          <h2 id="directory-title">Published Calculator Directory</h2>
          <p>
            Showing {filtered.length} of {calculators.length} published calculators.
          </p>
        </div>
        {hasFilters && (
          <button type="button" className={styles.resetButton} onClick={reset}>
            Reset filters
          </button>
        )}
      </div>

      <div className={styles.filters} role="group" aria-label="Calculator directory filters">
        <div className={styles.field}>
          <label htmlFor="directory-search">Search calculators</label>
          <div className={styles.searchField}>
            <input
              ref={inputRef}
              id="directory-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, purpose or keyword"
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear directory search"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="directory-category">Category</label>
          <select
            id="directory-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="all">All published categories</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name} ({group.calculatorCount})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.results} aria-live="polite">
        {visibleGroups.length > 0 ? (
          visibleGroups.map((group) => (
            <section
              key={group.id}
              className={styles.group}
              aria-labelledby={`directory-group-${group.id}`}
              data-directory-group={group.id}
            >
              <div className={styles.groupHeading}>
                <span className={styles.icon} aria-hidden="true"><CategoryIcon id={group.id}/></span>
                <div>
                  <h3 id={`directory-group-${group.id}`}>{group.name}</h3>
                  <p>{group.description}</p>
                </div>
                <span className={styles.count}>
                  {group.calculators.length} result{group.calculators.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className={styles.cardGrid}>
                {group.calculators.map((calculator) => (
                  <Link
                    key={calculator.id}
                    href={calculator.route}
                    className={styles.card}
                    data-directory-calculator={calculator.id}
                  >
                    <span className={styles.cardIcon} aria-hidden="true">
                      <CategoryIcon id={calculator.category}/>
                    </span>
                    <span className={styles.cardCopy}>
                      <strong>{calculator.title}</strong>
                      <span>{calculator.shortDescription}</span>
                    </span>
                    <span className={styles.cardAction}>Open →</span>
                  </Link>
                ))}
              </div>
              <Link className={styles.categoryLink} href={group.route}>
                View {group.name}
              </Link>
            </section>
          ))
        ) : (
          <div className={styles.empty} role="status">
            <h3>No published calculators match</h3>
            <p>Try another keyword or reset the category filter.</p>
            <button type="button" onClick={reset}>Reset filters</button>
          </div>
        )}
      </div>
    </section>
  );
}
