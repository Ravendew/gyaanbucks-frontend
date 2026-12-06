import Link from 'next/link';
import { buildBreadcrumbSchema, type BreadcrumbItem } from '@/lib/seo';
import { safeJsonLd } from '@/lib/calculatorPublishing/structuredData';
import styles from './Breadcrumbs.module.css';

type Props = {
  items: readonly BreadcrumbItem[];
  schemaId: string;
};

export default function Breadcrumbs({ items, schemaId }: Props) {
  const schema = buildBreadcrumbSchema(items);

  return (
    <>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <ol>
          {items.map((item, index) => {
            const current = index === items.length - 1;
            return (
              <li key={`${item.path}-${item.name}`}>
                {current ? (
                  <span aria-current="page">{item.name}</span>
                ) : (
                  <Link href={item.path}>{item.name}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <script
        id={schemaId}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }}
      />
    </>
  );
}
