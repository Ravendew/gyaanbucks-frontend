'use client';

import { useMemo, useState } from 'react';
import {
  calculateUpsc2026AgeEligibility,
  UPSC_CSE_EXAM_YEAR,
  upscCategoryRules,
  type UpscCategory,
} from '@/lib/upscEligibility';
import styles from './page.module.css';

export default function UpscAgeClient() {
  const [dob, setDob] = useState('');
  const [category, setCategory] = useState<UpscCategory>('general');
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => {
    if (!submitted) return null;
    return calculateUpsc2026AgeEligibility(dob, category);
  }, [dob, category, submitted]);

  const selectedRule = upscCategoryRules[category];

  return (
    <section className={styles.upscBox}>
      <div className={styles.upscPattern} />

      <div className={styles.upscHeader}>
        <div>
          <span className={styles.upscBadge}>UPSC CSE 2026 Age Tool</span>
          <h2>Check UPSC CSE 2026 Age Window</h2>
          <p>
            Check your age against the officially notified 1 August 2026
            cutoff and the selected category relaxation.
          </p>
        </div>

        <div className={styles.upscIcon}>📘</div>
      </div>

      <div className={styles.inputPanel}>
        <div className={styles.inputGrid}>
          <div className={styles.inputGroup}>
            <label htmlFor="dob">Date of Birth</label>
            <input
              id="dob"
              type="date"
              value={dob}
              onChange={(event) => {
                setDob(event.target.value);
                setSubmitted(false);
              }}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="examYear">Verified Examination Year</label>
            <input
              id="examYear"
              type="number"
              value={UPSC_CSE_EXAM_YEAR}
              readOnly
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value as UpscCategory);
                setSubmitted(false);
              }}
            >
              <option value="general">General / EWS</option>
              <option value="obc">OBC eligible for reservation</option>
              <option value="scst">SC / ST</option>
              <option value="pwbd-general">PwBD - General / EWS</option>
              <option value="pwbd-obc">PwBD - OBC</option>
              <option value="pwbd-scst">PwBD - SC / ST</option>
            </select>
          </div>
        </div>

        <div className={styles.ruleNote}>
          <span>Selected CSE 2026 age rule</span>
          <strong>
            At least 21 and not yet {selectedRule.upperAgeExclusive} on 1
            August 2026
          </strong>
        </div>

        <div className={styles.actionRow}>
          <button
            type="button"
            className={styles.calculateButton}
            onClick={() => setSubmitted(true)}
          >
            Check Age Window
          </button>

          <button
            type="button"
            className={styles.resetButton}
            onClick={() => {
              setDob('');
              setCategory('general');
              setSubmitted(false);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {!submitted && (
        <div className={styles.emptyState}>
          <strong>Verified for Civil Services Examination 2026</strong>
          <span>The notified age cutoff is 1 August 2026.</span>
        </div>
      )}

      {submitted && result && (
        <div
          className={`${styles.resultBox} ${
            result.eligibleByAge ? styles.eligibleBox : styles.notEligibleBox
          }`}
        >
          <div className={styles.resultTop}>
            <span>
              {result.eligibleByAge
                ? 'Within the notified age window'
                : 'Outside the notified age window'}
            </span>
            <strong>
              {result.years}Y {result.months}M {result.days}D
            </strong>
            <p>Age as on 1 August 2026</p>
          </div>

          <div className={styles.resultGrid}>
            <div>
              <span>Category</span>
              <strong>{selectedRule.label}</strong>
            </div>
            <div>
              <span>Allowed age range</span>
              <strong>21 to under {selectedRule.upperAgeExclusive}</strong>
            </div>
            <div>
              <span>Age-window result</span>
              <strong>{result.eligibleByAge ? 'Within' : 'Outside'}</strong>
            </div>
          </div>

          <div className={styles.messageBox}>{result.message}</div>
          <div className={styles.messageBox}>
            This is an age-only check. It does not evaluate nationality,
            education, attempts, certificates, service-specific standards, or
            Defence/Ex-servicemen relaxations. The official UPSC notification
            determines eligibility.
          </div>
        </div>
      )}

      {submitted && !result && (
        <p className={styles.errorText}>Please enter a valid date of birth.</p>
      )}
    </section>
  );
}
