import type { ReactNode } from 'react';
import type {
  CalculatorResultState,
  CalculatorResultTone,
} from './types';
import styles from './CalculatorResults.module.css';

type CalculatorCardProps = {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function CalculatorCard({
  title,
  description,
  children,
  className,
}: CalculatorCardProps) {
  return (
    <section className={`${styles.card} ${className ?? ''}`}>
      {(title || description) && (
        <header className={styles.cardHeader}>
          {title && <h2>{title}</h2>}
          {description && <p>{description}</p>}
        </header>
      )}
      {children}
    </section>
  );
}

type ResultMetricProps = {
  label: string;
  value: string;
  detail?: string;
  primary?: boolean;
  tone?: CalculatorResultTone;
};

export function ResultMetric({
  label,
  value,
  detail,
  primary,
  tone = 'neutral',
}: ResultMetricProps) {
  return (
    <div className={`${styles.metric} ${primary ? styles.primaryMetric : ''}`} data-tone={tone}>
      {tone !== 'neutral' && (
        <span className={styles.visuallyHidden}>
          {tone === 'positive' ? 'Positive result. ' : tone === 'negative' ? 'Negative result. ' : 'Warning result. '}
        </span>
      )}
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}

type ResultCardProps = {
  title?: string;
  state: CalculatorResultState;
  idleMessage?: string;
  message?: string;
  children?: ReactNode;
};

export function ResultCard({
  title = 'Your result',
  state,
  idleMessage = 'Enter your values and calculate to see a result.',
  message,
  children,
}: ResultCardProps) {
  const announcement = state === 'ready' || state === 'warning' || state === 'error';
  return (
    <section
      className={styles.resultCard}
      aria-labelledby="calculator-result-title"
      aria-live={announcement ? 'polite' : 'off'}
      aria-atomic={announcement ? true : undefined}
      data-state={state}
    >
      <h2 id="calculator-result-title">{title}</h2>
      {(state === 'warning' || state === 'error') && (
        <p className={styles.stateLabel}>{state === 'warning' ? 'Warning result' : 'Result unavailable'}</p>
      )}
      {state === 'idle' ? (
        <p className={styles.idle}>{idleMessage}</p>
      ) : (
        <>
          {message && <p className={styles.resultMessage}>{message}</p>}
          <div className={styles.metrics}>{children}</div>
        </>
      )}
    </section>
  );
}

type ValidationMessageProps = {
  tone?: 'error' | 'warning' | 'info';
  title?: string;
  children: ReactNode;
  id?: string;
};

export function ValidationMessage({
  tone = 'error',
  title,
  children,
  id,
}: ValidationMessageProps) {
  return (
    <div
      id={id}
      className={styles.validation}
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {title && <strong>{title}</strong>}
      <div>{children}</div>
    </div>
  );
}
