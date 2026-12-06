/* eslint-disable @next/next/no-img-element -- published CMS media can use configured external hosts. */
import Link from 'next/link';
import type { BlogSummary } from '@/lib/cms/types';
import styles from '@/app/blog/blog.module.css';
export default function BlogCard({post}:{post:BlogSummary}){
 return <Link className={styles.card} href={`/blog/${post.slug}`}>
  {post.featured_image_url && <img className={styles.cardImage} src={post.featured_image_url} alt={post.featured_image_alt??''} loading="lazy"/>}
  <div className={styles.cardBody}><small>{post.category_slug?.replace(/-/g,' ') || 'Guide'} · {new Date(post.published_at).toLocaleDateString('en-IN',{dateStyle:'medium'})}</small><h2>{post.title}</h2><p>{post.excerpt}</p><strong>Read guide →</strong></div>
 </Link>;
}
