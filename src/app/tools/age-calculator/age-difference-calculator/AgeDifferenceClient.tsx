'use client';

import { useState } from 'react';
import {
  absoluteCalendarDifference,
  comparePlainDates,
  parseIsoDate,
} from '@/lib/dateCalculations';
import styles from './page.module.css';

type Result = {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  older: string;
};

function calculateDifference(d1: string, d2: string): Result | null {
  const date1 = parseIsoDate(d1);
  const date2 = parseIsoDate(d2);
  if (!date1 || !date2) return null;

  const comparison = comparePlainDates(date1, date2);
  const difference = absoluteCalendarDifference(date1, date2);
  const older =
    comparison === 0 ? 'Both people are the same age' : comparison < 0 ? 'Person 1 is older' : 'Person 2 is older';

  return { ...difference, older };
}

export default function AgeDifferenceClient() {
  const [dob1, setDob1] = useState('');
  const [dob2, setDob2] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const result = calculateDifference(dob1, dob2);

  return (
    <section className={styles.diffBox}>
      <div className={styles.diffHeader}>
        <h2>Compare Two Ages</h2>
        <p>
          Enter two dates of birth to calculate the exact age difference between
          them.
        </p>
      </div>

      <div className={styles.diffInputs}>
        <div className={styles.inputGroup}>
          <label htmlFor="age-difference-calculator-1">Person 1 DOB</label>
          <input id="age-difference-calculator-1"
            type="date"
            value={dob1}
            onChange={(e) => setDob1(e.target.value)}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="age-difference-calculator-2">Person 2 DOB</label>
          <input id="age-difference-calculator-2"
            type="date"
            value={dob2}
            onChange={(e) => setDob2(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.actionRow}>
        <button
          className={styles.calculateButton}
          onClick={() => setSubmitted(true)}
        >
          Compare Ages
        </button>

        <button
          className={styles.resetButton}
          onClick={() => {
            setDob1('');
            setDob2('');
            setSubmitted(false);
          }}
        >
          Reset
        </button>
      </div>

      {!submitted && (
        <div className={styles.emptyState}>
          <strong>Enter both dates to compare</strong>
          <span>Age difference will be shown clearly.</span>
        </div>
      )}

      {submitted && result && (
        <div className={styles.resultBox}>
          <h3>
            Age Difference: {result.years}Y {result.months}M {result.days}D
          </h3>

          <div className={styles.resultGrid}>
            <div>
              <span>Years</span>
              <strong>{result.years}</strong>
            </div>

            <div>
              <span>Months</span>
              <strong>{result.months}</strong>
            </div>

            <div>
              <span>Days</span>
              <strong>{result.days}</strong>
            </div>
          </div>

          <div className={styles.summary}>
            <p>Total Difference: {result.totalDays.toLocaleString()} days</p>
            <p>{result.older}</p>
          </div>
        </div>
      )}

      {submitted && !result && (
        <p className={styles.errorText}>
          Please select valid dates to compare.
        </p>
      )}
    </section>
  );
}
