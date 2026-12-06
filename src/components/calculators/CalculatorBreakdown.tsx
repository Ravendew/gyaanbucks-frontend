import type {
  BreakdownColumn,
  BreakdownDatum,
  BreakdownRow,
} from './types';
import styles from './CalculatorResults.module.css';

type BreakdownChartProps = {
  title: string;
  description?: string;
  data: readonly BreakdownDatum[];
  emptyMessage?: string;
};

export function BreakdownChart({
  title,
  description,
  data,
  emptyMessage = 'No chart data is available for these values.',
}: BreakdownChartProps) {
  const finiteData = data.filter((item) => Number.isFinite(item.value));
  const positiveTotal = finiteData.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  return (
    <section className={styles.breakdown} aria-labelledby="breakdown-chart-title">
      <header>
        <h3 id="breakdown-chart-title">{title}</h3>
        {description && <p>{description}</p>}
      </header>
      {finiteData.length === 0 ? (
        <p className={styles.idle}>{emptyMessage}</p>
      ) : (
        <ul className={styles.chartList}>
          {finiteData.map((item) => {
            const width = positiveTotal > 0 && item.value > 0
              ? Math.max(2, (item.value / positiveTotal) * 100)
              : 0;
            return (
              <li key={item.id} data-tone={item.tone ?? 'neutral'}>
                <div className={styles.chartLabel}>
                  <span>{item.label}</span>
                  <strong>{item.formattedValue}</strong>
                </div>
                <div className={styles.track} aria-hidden="true">
                  <span style={{ width: `${Math.min(width, 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

type BreakdownTableProps = {
  caption: string;
  columns: readonly BreakdownColumn[];
  rows: readonly BreakdownRow[];
  emptyMessage?: string;
};

export function BreakdownTable({
  caption,
  columns,
  rows,
  emptyMessage = 'No breakdown rows are available.',
}: BreakdownTableProps) {
  if (rows.length === 0) return <p className={styles.idle}>{emptyMessage}</p>;

  return (
    <div className={styles.tableRegion} tabIndex={0} role="region" aria-label={`${caption}, scrollable table`}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={column.numeric ? styles.numeric : undefined}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column, index) => {
                const Cell = index === 0 ? 'th' : 'td';
                return (
                  <Cell
                    key={column.key}
                    {...(index === 0 ? { scope: 'row' as const } : {})}
                    className={column.numeric ? styles.numeric : undefined}
                  >
                    {row.cells[column.key] ?? '—'}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
