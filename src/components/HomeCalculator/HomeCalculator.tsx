'use client';

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { evaluateMathExpression, formatMathResult, isSupportedMathInput, type AngleMode } from '@/lib/mathExpression';
import styles from './HomeCalculator.module.css';

const basicKeys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', '=', '+', 'AC', 'Back', '%', '√'];
const advancedKeys = ['sin', 'cos', 'tan', 'π', 'x²', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '%', '=', 'AC', 'Back', '√', '00'];

export default function HomeCalculator() {
  const [value, setValue] = useState('0');
  const [mode, setMode] = useState<'basic' | 'advanced'>('basic');
  const [angleMode, setAngleMode] = useState<AngleMode>('degrees');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [virtualKeyboardEnabled, setVirtualKeyboardEnabled] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const clear = () => {
    setValue('0');
    setErrorMessage('');
    setJustEvaluated(false);
  };

  const evaluate = () => {
    try {
      setValue(formatMathResult(evaluateMathExpression(value, angleMode)));
      setErrorMessage('');
      setJustEvaluated(true);
    } catch (error) {
      setErrorMessage(error instanceof Error && error.message === 'Division by zero' ? 'Division by zero is not defined.' : 'Check the expression and try again.');
      setJustEvaluated(false);
    }
  };

  const press = (key: string) => {
    if (key === 'AC') return clear();
    if (key === 'Back') {
      setValue((current) => (current.length > 1 ? current.slice(0, -1) : '0'));
      setErrorMessage('');
      setJustEvaluated(false);
      return;
    }
    if (key === '=') return evaluate();

    const scientificFunction = ['sin', 'cos', 'tan'].includes(key);
    const token = key === 'x²' ? '^2' : key;
    const continuesResult = ['+', '-', '×', '÷', '^', '%', 'x²'].includes(key);
    setValue((current) => {
      if (key === '√') return current === '0' ? 'sqrt(' : `sqrt(${current})`;
      if (scientificFunction) return current === '0' ? `${key}(` : `${key}(${current})`;
      if (justEvaluated && !continuesResult) return token;
      if (current === '0' && !['.', '+', '-', '×', '÷', '%', 'x²'].includes(key)) return token;
      return current + token;
    });
    setErrorMessage('');
    setJustEvaluated(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === '=') {
      event.preventDefault();
      evaluate();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      clear();
    } else if (justEvaluated && /^[0-9.(]$/.test(event.key)) {
      setValue('');
      setJustEvaluated(false);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (!isSupportedMathInput(event.clipboardData.getData('text'))) event.preventDefault();
  };

  const toggleVirtualKeyboard = () => {
    const enable = !virtualKeyboardEnabled;
    flushSync(() => setVirtualKeyboardEnabled(enable));

    if (enable) {
      const input = inputRef.current;
      input?.focus({ preventScroll: true });
      if (value === '0' || justEvaluated) {
        input?.select();
      } else {
        input?.setSelectionRange(value.length, value.length);
      }
    } else {
      inputRef.current?.blur();
    }
  };

  return (
    <section className={styles.calculatorSection} aria-label="Online calculator">
      <div className={styles.wrapper}>
        <div className={styles.calculatorCard}>
          <div className={`${styles.tabs} ${mode === 'advanced' ? styles.advancedTabs : ''}`}>
            <button type="button" data-calculator-mode="basic" className={mode === 'basic' ? styles.activeTab : ''} onClick={() => setMode('basic')}>Basic</button>
            <button type="button" data-calculator-mode="advanced" className={mode === 'advanced' ? styles.activeTab : ''} onClick={() => setMode('advanced')}>Advanced</button>
            {mode === 'advanced' && <button type="button" aria-label="Toggle degree and radian mode" onClick={() => setAngleMode((current) => current === 'degrees' ? 'radians' : 'degrees')}>{angleMode === 'degrees' ? 'DEG' : 'RAD'}</button>}
          </div>

          <label className={styles.displayLabel} htmlFor="calculator-expression">Calculator expression</label>
          <div className={styles.displayWrap}>
            <input
              ref={inputRef}
              id="calculator-expression"
              type="text"
              className={styles.display}
              aria-label="Calculator expression"
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'calculator-error' : 'calculator-help'}
              autoComplete="off"
              inputMode={virtualKeyboardEnabled ? 'decimal' : 'none'}
              enterKeyHint="done"
              spellCheck={false}
              value={value}
              onChange={(event) => {
                if (isSupportedMathInput(event.target.value)) {
                  setValue(event.target.value || '0');
                  setErrorMessage('');
                  setJustEvaluated(false);
                }
              }}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
            />
            <button
              type="button"
              className={styles.keyboardToggle}
              aria-label={virtualKeyboardEnabled ? 'Hide system keyboard' : 'Use system keyboard'}
              aria-pressed={virtualKeyboardEnabled}
              aria-controls="calculator-expression"
              data-virtual-keyboard={virtualKeyboardEnabled ? 'enabled' : 'disabled'}
              onClick={toggleVirtualKeyboard}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M7 9h.01M11 9h.01M15 9h.01M18 9h.01M7 13h.01M11 13h.01M15 13h.01M8 16h8" />
              </svg>
            </button>
          </div>
          <p id="calculator-help" className={styles.helpText}>
            {virtualKeyboardEnabled
              ? 'System keyboard enabled. Press Enter or = to calculate.'
              : 'Use the keypad below, a physical keyboard, or enable the system keyboard.'}
          </p>
          {errorMessage && <p id="calculator-error" className={styles.errorMessage} role="alert">{errorMessage}</p>}

          <div className={styles.keys}>
            {(mode === 'basic' ? basicKeys : advancedKeys).map((key) => (
              <button key={`${mode}-${key}`} type="button" data-calculator-key={key} onClick={() => press(key)} className={key === '=' ? styles.equalKey : key === 'AC' ? styles.clearKey : ''}>{key}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
