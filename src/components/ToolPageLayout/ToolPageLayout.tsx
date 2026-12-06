import RelatedGuides from '@/components/cms/RelatedGuides';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import ToolSidebar from '@/components/ToolSidebar/ToolSidebar';
import type { CalculatorId } from '@/data/calculatorRegistry';
import styles from './ToolPageLayout.module.css';

type ToolPageLayoutProps = {
  hero?: React.ReactNode;
  children: React.ReactNode;
  calculatorId?: CalculatorId;
};

export default function ToolPageLayout({
  hero,
  children,
  calculatorId,
}: ToolPageLayoutProps) {
  return (
    <>
      <Header />

      <main className={styles.page}>
        {hero && <section className={styles.heroFull}>{hero}</section>}

        <div className={styles.container}>
          <section className={styles.content}>{children}{calculatorId && <RelatedGuides calculatorIds={[calculatorId]} />}</section>
          <ToolSidebar calculatorId={calculatorId} />
        </div>
      </main>

      <Footer />
    </>
  );
}
