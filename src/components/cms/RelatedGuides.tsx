import Link from 'next/link';
import { getPublishedPostsForCalculators } from '@/lib/cms/queries';
import { publishedCalculators } from '@/data/calculatorRegistry';
import styles from '@/app/blog/blog.module.css';

export default async function RelatedGuides({ calculatorIds }: { calculatorIds: readonly string[] }) {
  const ids=calculatorIds.filter(id=>publishedCalculators.some(item=>item.id===id));
  if(!ids.length)return null;
  const articles=await getPublishedPostsForCalculators(ids);
  if(!articles.length)return null;
  return <section className={styles.related} aria-label="Related guides and articles"><h2>Related guides &amp; articles</h2><div className={styles.relatedCards}>{articles.map(article=><Link key={article.id} href={`/blog/${article.slug}`}><strong>{article.title}</strong><span>Read guide →</span></Link>)}</div></section>;
}
