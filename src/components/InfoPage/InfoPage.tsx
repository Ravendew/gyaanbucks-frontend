import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import styles from './InfoPage.module.css';

export type InfoPageTocItem = { id: string; label: string };

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  path: string;
  toc?: readonly InfoPageTocItem[];
  children: React.ReactNode;
  lastUpdated?: string;
};

export default function InfoPage({
  eyebrow,
  title,
  description,
  path,
  toc = [],
  children,
  lastUpdated = '4 December 2026',
}: Props) {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.breadcrumbWrap}>
          <Breadcrumbs
            schemaId={`${path.replaceAll('/', '-').replace(/^-|-$/g, '') || 'home'}-breadcrumb-schema`}
            items={[
              { name: 'Home', path: '/' },
              { name: title, path },
            ]}
          />
        </div>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1>{title}</h1>
          <p className={styles.description}>{description}</p>
          <p className={styles.updated}>Last updated: {lastUpdated}</p>
        </header>

        <div className={`${styles.layout} ${toc.length === 0 ? styles.singleColumn : ''}`}>
          {toc.length > 0 && (
            <aside className={styles.toc} aria-labelledby="page-contents-title">
              <h2 id="page-contents-title">On this page</h2>
              <nav aria-label="On this page">
                {toc.map((item) => (
                  <Link key={item.id} href={`#${item.id}`}>{item.label}</Link>
                ))}
              </nav>
            </aside>
          )}
          <article className={styles.article}>{children}</article>
        </div>
      </main>
      <Footer />
    </>
  );
}
