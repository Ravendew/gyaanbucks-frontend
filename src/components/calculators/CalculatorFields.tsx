'use client';

import type { ChangeEvent, ReactNode } from 'react';
import { businessCurrencyDefinitions } from '@/lib/businessStandards';
import type {
  CalculatorCurrency,
  CalculatorJurisdiction,
  CalculatorSelectOption,
} from './types';
import styles from './CalculatorFields.module.css';

type SharedFieldProps = {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

type CalculatorFieldProps = SharedFieldProps & {
  children: (describedBy: string | undefined) => ReactNode;
};

export function CalculatorField({
  id,
  label,
  helperText,
  error,
  required,
  className,
  children,
}: CalculatorFieldProps) {
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`${styles.field} ${className ?? ''}`}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required} aria-hidden="true"> *</span>}
      </label>
      {children(describedBy)}
      {helperText && <p id={helperId} className={styles.helper}>{helperText}</p>}
      {error && <p id={errorId} className={styles.error}>{error}</p>}
    </div>
  );
}

type CalculatorInputProps = SharedFieldProps & {
  value: string;
  onChange: (value: string) => void;
  kind?: 'text' | 'number' | 'decimal' | 'integer';
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number | 'any';
  autoComplete?: string;
};

export function CalculatorInput({
  id,
  label,
  value,
  onChange,
  kind = 'text',
  placeholder,
  prefix,
  suffix,
  min,
  max,
  step,
  autoComplete = 'off',
  helperText,
  error,
  required,
  disabled,
  className,
}: CalculatorInputProps) {
  const inputMode = kind === 'integer' ? 'numeric' : kind === 'decimal' || kind === 'number' ? 'decimal' : undefined;
  const type = kind === 'text' ? 'text' : 'number';

  return (
    <CalculatorField {...{ id, label, helperText, error, required, disabled, className }}>
      {(describedBy) => (
        <div className={`${styles.controlShell} ${error ? styles.invalidShell : ''}`}>
          {prefix && <span className={styles.affix} aria-hidden="true">{prefix}</span>}
          <input
            id={id}
            className={styles.input}
            type={type}
            inputMode={inputMode}
            value={value}
            onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
            placeholder={placeholder}
            min={min}
            max={max}
            step={step}
            required={required}
            disabled={disabled}
            autoComplete={autoComplete}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
          />
          {suffix && <span className={styles.affix} aria-hidden="true">{suffix}</span>}
        </div>
      )}
    </CalculatorField>
  );
}

type CurrencyInputProps = Omit<CalculatorInputProps, 'kind' | 'prefix'> & {
  currency: CalculatorCurrency;
};

export function CurrencyInput({ currency, ...props }: CurrencyInputProps) {
  return (
    <CalculatorInput
      {...props}
      kind="decimal"
      prefix={businessCurrencyDefinitions[currency].symbol}
    />
  );
}

export function PercentageInput(props: Omit<CalculatorInputProps, 'kind' | 'suffix'>) {
  return <CalculatorInput {...props} kind="decimal" suffix="%" />;
}

type CalculatorSelectProps<Value extends string> = SharedFieldProps & {
  value: Value;
  onChange: (value: Value) => void;
  options: readonly CalculatorSelectOption<Value>[];
};

export function CalculatorSelect<Value extends string>({
  id,
  label,
  value,
  onChange,
  options,
  helperText,
  error,
  required,
  disabled,
  className,
}: CalculatorSelectProps<Value>) {
  return (
    <CalculatorField {...{ id, label, helperText, error, required, disabled, className }}>
      {(describedBy) => (
        <select
          id={id}
          className={`${styles.select} ${error ? styles.invalidControl : ''}`}
          value={value}
          onChange={(event) => onChange(event.target.value as Value)}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </CalculatorField>
  );
}

const currencyOptions = Object.values(businessCurrencyDefinitions).map((currency) => ({
  value: currency.code,
  label: `${currency.code} (${currency.symbol})`,
}));

export function CurrencySelect(props: Omit<CalculatorSelectProps<CalculatorCurrency>, 'options'>) {
  return <CalculatorSelect {...props} options={currencyOptions} />;
}

const jurisdictionLabels: Record<CalculatorJurisdiction, string> = {
  GLOBAL: 'Global / not jurisdiction-specific',
  US: 'United States',
  GB: 'United Kingdom',
  CA: 'Canada',
  AU: 'Australia',
  EU: 'European Union',
  IN: 'India',
};

export function JurisdictionSelect({
  jurisdictions,
  ...props
}: Omit<CalculatorSelectProps<CalculatorJurisdiction>, 'options'> & {
  jurisdictions: readonly CalculatorJurisdiction[];
}) {
  const options = jurisdictions.map((jurisdiction) => ({
    value: jurisdiction,
    label: jurisdictionLabels[jurisdiction],
  }));
  return <CalculatorSelect {...props} options={options} />;
}

type CalculatorCheckboxProps = SharedFieldProps & {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function CalculatorCheckbox({
  id,
  label,
  checked,
  onChange,
  helperText,
  disabled,
}: CalculatorCheckboxProps) {
  const helperId = helperText ? `${id}-helper` : undefined;
  return (
    <div className={styles.checkboxField}>
      <label htmlFor={id} className={styles.checkboxLabel}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          disabled={disabled}
          aria-describedby={helperId}
        />
        <span>{label}</span>
      </label>
      {helperText && <p id={helperId} className={styles.helper}>{helperText}</p>}
    </div>
  );
}
