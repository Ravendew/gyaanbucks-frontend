import assert from 'node:assert/strict';
import test from 'node:test';
import { businessCurrencyDefinitions } from '../src/lib/businessStandards.ts';
import {
  createCsv,
  escapeCsvCell,
  formatCalculatorCurrency,
  parseCalculatorNumber,
  protectCsvFormula,
  safeDownloadFilename,
} from '../src/lib/calculatorUi.ts';
import { calculatorUiCapabilities } from '../src/components/calculators/contracts.ts';

test('calculator numeric parsing preserves empty and intermediate typing states', () => {
  assert.deepEqual(parseCalculatorNumber(''), { state: 'empty', value: null });
  assert.deepEqual(parseCalculatorNumber('-'), { state: 'intermediate', value: null });
  assert.deepEqual(parseCalculatorNumber('.'), { state: 'intermediate', value: null });
  assert.deepEqual(parseCalculatorNumber('12.'), { state: 'intermediate', value: null });
});

test('calculator numeric parsing accepts finite decimals without coercing invalid text', () => {
  assert.deepEqual(parseCalculatorNumber('12.50'), { state: 'valid', value: 12.5 });
  assert.deepEqual(parseCalculatorNumber('-.5'), { state: 'valid', value: -0.5 });
  assert.deepEqual(parseCalculatorNumber('abc'), { state: 'invalid', value: null });
  assert.deepEqual(parseCalculatorNumber('Infinity'), { state: 'invalid', value: null });
});

test('all six supported currencies use existing definitions and finite formatting', () => {
  assert.deepEqual(Object.keys(businessCurrencyDefinitions), ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'INR']);
  for (const currency of calculatorUiCapabilities.currencies) {
    const formatted = formatCalculatorCurrency(1234.5, currency);
    assert.notEqual(formatted, 'Unavailable');
    assert.match(formatted, /1[,\s.]?234|1\.234/);
  }
  assert.equal(formatCalculatorCurrency(Number.NaN, 'USD'), 'Unavailable');
});

test('CSV cells escape quotes, commas and new lines', () => {
  assert.equal(escapeCsvCell('plain'), 'plain');
  assert.equal(escapeCsvCell('a,b'), '"a,b"');
  assert.equal(escapeCsvCell('say "hello"'), '"say ""hello"""');
  assert.equal(escapeCsvCell('line\nbreak'), '"line\nbreak"');
  assert.equal(escapeCsvCell(-12.5), '-12.5');
});

test('CSV output protects user-controlled spreadsheet formulas', () => {
  for (const dangerous of ['=SUM(A1:A2)', '+cmd', '-2+3', '@IMPORT', '  =formula']) {
    assert.equal(protectCsvFormula(dangerous).startsWith("'"), true);
  }
  assert.equal(protectCsvFormula('ordinary value'), 'ordinary value');
  assert.equal(createCsv([['Label', 'Value'], ['Input', '=1+1']]), "Label,Value\r\nInput,'=1+1");
});

test('CSV filenames are normalized and always end in csv', () => {
  assert.equal(safeDownloadFilename('Quarterly Results'), 'quarterly-results.csv');
  assert.equal(safeDownloadFilename('../../unsafe.CSV'), 'unsafe.csv');
  assert.equal(safeDownloadFilename(''), 'calculation-results.csv');
});

test('calculator UI contract exposes required international and result states', () => {
  assert.deepEqual(calculatorUiCapabilities.currencies, ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'INR']);
  assert(calculatorUiCapabilities.jurisdictions.includes('GLOBAL'));
  assert.deepEqual(calculatorUiCapabilities.resultStates, ['idle', 'ready', 'warning', 'error']);
  assert.deepEqual(calculatorUiCapabilities.resultActions, ['copy', 'share-page', 'csv']);
});

test('optional page sections remain optional rather than forced placeholders', () => {
  assert(calculatorUiCapabilities.optionalPageSections.includes('breakdown'));
  assert(calculatorUiCapabilities.optionalPageSections.includes('advertising'));
  assert.equal(new Set(calculatorUiCapabilities.optionalPageSections).size, calculatorUiCapabilities.optionalPageSections.length);
});
