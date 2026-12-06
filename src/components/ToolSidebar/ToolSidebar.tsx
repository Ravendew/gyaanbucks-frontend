import Link from 'next/link';
import {
  getRelatedCalculators,
  publishedCalculators,
  type CalculatorId,
} from '@/data/calculatorRegistry';
import styles from './ToolSidebar.module.css';

type ToolSidebarProps = { calculatorId?: CalculatorId };

export default function ToolSidebar({ calculatorId }: ToolSidebarProps) {
  const primaryTools = calculatorId
    ? getRelatedCalculators(calculatorId)
    : publishedCalculators;
  const tools = [
    ...primaryTools,
    ...publishedCalculators.filter(
      (calculator) =>
        calculator.id !== calculatorId &&
        !primaryTools.some((related) => related.id === calculator.id),
    ),
  ].slice(0, 10);

  return (
    <aside className={styles.sidebar}>
      <h3 className={styles.title}>Popular Tools</h3>

      <ul className={styles.list}>
        {tools.map((calculator) => (
          <li key={calculator.id}>
            <Link href={calculator.route}>{calculator.title}</Link>
          </li>
        ))}
      </ul>

      <div className={styles.card}>
        <h4>Browse Active Calculators</h4>
        <p>See every calculator that is currently available on GyaanBucks.</p>
        <Link href="/tools" className={styles.cta}>
          View All Calculators
        </Link>
      </div>
    </aside>
  );
}
