'use client';

import { useMemo, useState } from 'react';
import { calculateMortgage } from '@/lib/mortgageCalculations';
import { formatNumber } from '@/lib/formatters';
import { parseFiniteNumber } from '@/lib/inputValidation';
import styles from './page.module.css';

export default function MortgageCalculatorClient() {
  const [propertyPrice, setPropertyPrice] = useState('6000000');
  const [downPayment, setDownPayment] = useState('1000000');
  const [interestRate, setInterestRate] = useState('8.5');
  const [years, setYears] = useState('20');
  const [showResult, setShowResult] = useState(true);

  const result = useMemo(() => {
    const price = parseFiniteNumber(propertyPrice);
    const down = parseFiniteNumber(downPayment);
    const annualRate = parseFiniteNumber(interestRate);
    const tenureYears = parseFiniteNumber(years);
    if (price === null || down === null || annualRate === null || tenureYears === null) {
      return null;
    }
    return calculateMortgage(price, down, annualRate, tenureYears);
  }, [propertyPrice, downPayment, interestRate, years]);

  const handleCalculate = () => {
    setShowResult(true);
  };

  return (
    <div className={styles.calcBox}>
      <div className={styles.calcHeader}>
        <span>🏠</span>
        <div>
          <h2>Mortgage Payment Calculator</h2>
          <p>Use inputs or sliders, then press Calculate.</p>
        </div>
      </div>

      <div className={styles.formGrid}>
        <div>
          <label>Property Price (₹)</label>
          <input aria-label="Property price"
            type="number"
            value={propertyPrice}
            onChange={(e) => {
              setPropertyPrice(e.target.value);
              setShowResult(false);
            }}
          />
          <input aria-label="Property price slider"
            className={styles.slider}
            type="range"
            min="100000"
            max="50000000"
            step="100000"
            value={propertyPrice}
            onChange={(e) => {
              setPropertyPrice(e.target.value);
              setShowResult(false);
            }}
          />
        </div>

        <div>
          <label>Down Payment (₹)</label>
          <input aria-label="Down payment"
            type="number"
            value={downPayment}
            onChange={(e) => {
              setDownPayment(e.target.value);
              setShowResult(false);
            }}
          />
          <input aria-label="Down payment slider"
            className={styles.slider}
            type="range"
            min="0"
            max={propertyPrice || '50000000'}
            step="50000"
            value={downPayment}
            onChange={(e) => {
              setDownPayment(e.target.value);
              setShowResult(false);
            }}
          />
        </div>

        <div>
          <label>Interest Rate (%)</label>
          <input aria-label="Interest rate"
            type="number"
            step="0.1"
            value={interestRate}
            onChange={(e) => {
              setInterestRate(e.target.value);
              setShowResult(false);
            }}
          />
          <input aria-label="Interest rate slider"
            className={styles.slider}
            type="range"
            min="0"
            max="20"
            step="0.1"
            value={interestRate}
            onChange={(e) => {
              setInterestRate(e.target.value);
              setShowResult(false);
            }}
          />
        </div>

        <div>
          <label>Loan Tenure (Years)</label>
          <input aria-label="Loan tenure"
            type="number"
            value={years}
            onChange={(e) => {
              setYears(e.target.value);
              setShowResult(false);
            }}
          />
          <input aria-label="Loan tenure slider"
            className={styles.slider}
            type="range"
            min="1"
            max="40"
            step="1"
            value={years}
            onChange={(e) => {
              setYears(e.target.value);
              setShowResult(false);
            }}
          />
        </div>
      </div>

      <div className={styles.calculateWrap}>
        <button type="button" onClick={handleCalculate}>
          Calculate Mortgage EMI
        </button>
      </div>

      {showResult && result && (
        <>
          <div className={styles.resultGrid}>
            <div className={styles.resultCard}>
              <span>Loan Amount</span>
              <strong>₹{formatNumber(result.principal, 0)}</strong>
            </div>

            <div className={styles.resultCard}>
              <span>Monthly EMI</span>
              <strong>₹{formatNumber(result.monthlyPayment, 0)}</strong>
            </div>

            <div className={styles.resultCard}>
              <span>Total Interest</span>
              <strong>₹{formatNumber(result.totalInterest, 0)}</strong>
            </div>

            <div className={styles.resultCard}>
              <span>Total Payment</span>
              <strong>₹{formatNumber(result.totalPayment, 0)}</strong>
            </div>
          </div>

          <div className={styles.breakdownBox}>
            <h3>Payment Breakdown</h3>

            <div className={styles.bar}>
              <span
                style={{
                  width: `${(result.principal / result.totalPayment) * 100}%`,
                }}
              />
              <strong
                style={{
                  width: `${(result.totalInterest / result.totalPayment) * 100}%`,
                }}
              />
            </div>

            <div className={styles.legend}>
              <p>
                <span /> Principal
              </p>
              <p>
                <strong /> Interest
              </p>
            </div>
          </div>

          <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Loan amortization schedule">
            <h3>Yearly Payment Snapshot</h3>

            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Payments During Year</th>
                  <th>Remaining Balance</th>
                </tr>
              </thead>
              <tbody>
                {result.yearlyRows.slice(0, 10).map((row) => (
                  <tr key={row.year}>
                    <td>{row.year}</td>
                    <td>₹{formatNumber(row.payment, 0)}</td>
                    <td>₹{formatNumber(row.balance, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
