'use client';

import type { CalculatorModeOption } from './types';
import styles from './CalculatorControls.module.css';

type CalculatorModeProps<Value extends string> = {
  legend: string;
  name: string;
  value: Value;
  onChange: (value: Value) => void;
  options: readonly CalculatorModeOption<Value>[];
  disabled?: boolean;
};

export function CalculatorMode<Value extends string>({
  legend,
  name,
  value,
  onChange,
  options,
  disabled,
}: CalculatorModeProps<Value>) {
  return (
    <fieldset className={styles.mode} disabled={disabled}>
      <legend>{legend}</legend>
      <div className={styles.modeOptions}>
        {options.map((option) => (
          <label key={option.value} className={styles.modeOption}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <strong>{option.label}</strong>
              {option.description && <small>{option.description}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type CalculatorActionsProps = {
  calculateLabel?: string;
  resetLabel?: string;
  calculateDisabled?: boolean;
  resetDisabled?: boolean;
  onReset?: () => void;
};

export function CalculatorActions({
  calculateLabel = 'Calculate',
  resetLabel = 'Reset',
  calculateDisabled,
  resetDisabled,
  onReset,
}: CalculatorActionsProps) {
  return (
    <div className={styles.actions}>
      <button className={styles.primary} type="submit" disabled={calculateDisabled}>
        {calculateLabel}
      </button>
      {onReset && (
        <button
          className={styles.secondary}
          type="button"
          onClick={onReset}
          disabled={resetDisabled}
        >
          {resetLabel}
        </button>
      )}
    </div>
  );
}
