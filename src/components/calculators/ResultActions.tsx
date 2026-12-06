'use client';

import { useState } from 'react';
import { createCsv, safeDownloadFilename } from '@/lib/calculatorUi';
import type { CsvRow } from './types';
import styles from './ResultActions.module.css';

type ResultActionsProps = {
  copyText?: string;
  canonicalUrl: string;
  shareTitle: string;
  csvRows?: readonly CsvRow[];
  csvFilename?: string;
};

type Feedback = { tone: 'success' | 'error'; message: string } | null;

async function writeClipboard(text: string): Promise<void> {
  if (!navigator.clipboard?.writeText) {
    throw new Error('Clipboard API unavailable');
  }
  await navigator.clipboard.writeText(text);
}

export function ResultActions({
  copyText,
  canonicalUrl,
  shareTitle,
  csvRows,
  csvFilename = 'calculation-results.csv',
}: ResultActionsProps) {
  const [feedback, setFeedback] = useState<Feedback>(null);

  const copyResult = async () => {
    if (!copyText) return;
    try {
      await writeClipboard(copyText);
      setFeedback({ tone: 'success', message: 'Result copied.' });
    } catch {
      setFeedback({ tone: 'error', message: 'Copy failed. Select and copy the result manually.' });
    }
  };

  const sharePage = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: shareTitle, url: canonicalUrl });
        setFeedback({ tone: 'success', message: 'Share options opened.' });
        return;
      }
      await writeClipboard(canonicalUrl);
      setFeedback({ tone: 'success', message: 'Calculator page link copied.' });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setFeedback(null);
        return;
      }
      setFeedback({ tone: 'error', message: 'Sharing is unavailable. Copy the page address from your browser.' });
    }
  };

  const exportCsv = () => {
    if (!csvRows?.length) return;
    try {
      const blob = new Blob([createCsv(csvRows)], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = safeDownloadFilename(csvFilename);
      anchor.click();
      URL.revokeObjectURL(url);
      setFeedback({ tone: 'success', message: 'CSV file prepared.' });
    } catch {
      setFeedback({ tone: 'error', message: 'CSV export failed.' });
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.actions} role="group" aria-label="Result actions">
        {copyText && <button type="button" onClick={copyResult}>Copy result</button>}
        <button type="button" onClick={sharePage}>Share page</button>
        {csvRows?.length ? <button type="button" onClick={exportCsv}>Export CSV</button> : null}
      </div>
      <p
        className={styles.feedback}
        data-tone={feedback?.tone}
        role="status"
        aria-live="polite"
      >
        {feedback?.message ?? ''}
      </p>
    </div>
  );
}
