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
  totalWeeks: number;
  direction: string;
};

function calculateDateDifference(start: string, end: string): Result | null {
  const startDate = parseIsoDate(start);
  const endDate = parseIsoDate(end);
  if (!startDate || !endDate) return null;

  const difference = absoluteCalendarDifference(startDate, endDate);
  const direction =
    comparePlainDates(startDate, endDate) <= 0
      ? 'Start date to end date'
      : 'Dates were reversed for calculation';
  const totalWeeks = Math.floor(difference.totalDays / 7);

  return {
    ...difference,
    totalWeeks,
    direction,
  };
}

export default function DateDifferenceClient() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const result = calculateDateDifference(startDate, endDate);

  return (
    <section className={styles.dateToolBox}>
      <div className={styles.datePattern} />

      <div className={styles.dateHeader}>
        <div>
          <span className={styles.dateBadge}>📌 Event Date Gap Tool</span>
          <h2>Calculate Difference Between Two Dates</h2>
          <p>
            Choose any two calendar dates and find the exact gap in years,
            months, days, total days and completed weeks.
          </p>
        </div>

        <div className={styles.dateIcon}>🗓️</div>
      </div>

      <div className={styles.dateInputPanel}>
        <div className={styles.inputGrid}>
          <div className={styles.inputGroup}>
            <label htmlFor="date-difference-calculator-1">Start Date</label>
            <input id="date-difference-calculator-1"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="date-difference-calculator-2">End Date</label>
            <input id="date-difference-calculator-2"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
        </div>

        <div className={styles.actionRow}>
          <button
            type="button"
            className={styles.calculateButton}
            onClick={() => setSubmitted(true)}
          >
            Calculate Date Difference
          </button>

          <button
            type="button"
            className={styles.resetButton}
            onClick={() => {
              setStartDate('');
              setEndDate('');
              setSubmitted(false);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {!submitted && (
        <div className={styles.emptyState}>
          <strong>Compare any two dates</strong>
          <span>
            Useful for events, deadlines, project timelines and learning date
            intervals.
          </span>
        </div>
      )}

      {submitted && result && (
        <div className={styles.resultBox}>
          <div className={styles.mainResult}>
            <span>Exact Date Difference</span>
            <strong>
              {result.years}Y {result.months}M {result.days}D
            </strong>
            <p>{result.direction}</p>
          </div>

          <div className={styles.resultGrid}>
            <div>
              <span>Total Days</span>
              <strong>{result.totalDays.toLocaleString()}</strong>
            </div>

            <div>
              <span>Completed Weeks</span>
              <strong>{result.totalWeeks.toLocaleString()}</strong>
            </div>

            <div>
              <span>Remaining Days After Weeks</span>
              <strong>{result.totalDays % 7}</strong>
            </div>
          </div>
        </div>
      )}

      {submitted && !result && (
        <p className={styles.errorText}>
          Please select both dates to calculate the difference.
        </p>
      )}
    </section>
  );
}
