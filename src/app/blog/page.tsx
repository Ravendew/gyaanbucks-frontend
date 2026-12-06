import BlogCard from '@/components/cms/BlogCard';
import { publishedCalculatorCategories } from '@/data/calculatorRegistry';
import type {Metadata} from 'next';
import Link from 'next/link';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import {getPublishedPosts} from '@/lib/cms/queries';
import {notFound} from 'next/navigation';
import styles from './blog.module.css';
type Props={searchParams:Promise<{page?:string}>};
function pageNumber(value?:string){return value&&/^\d+$/.test(value)?Math.min(10000,Math.max(1,Number(value))):1;}
export async function generateMetadata({searchParams}:Props):Promise<Metadata>{const page=pageNumber((await searchParams).page);const indexable=await getPublishedPosts(1,(page-1)*24,true);return{robots:{index:indexable.length>0,follow:true},title:page===1?'Guides & Articles':`Guides & Articles - Page ${page}`,description:'Practical guides that explain calculator methods, assumptions and business metrics.',alternates:{canonical:`https://gyaanbucks.com/blog${page>1?`?page=${page}`:''}`}};}
export default async function BlogPage({searchParams}:Props){
 const page=pageNumber((await searchParams).page),rows=await getPublishedPosts(25,(page-1)*24),posts=rows.slice(0,24);
 if(page>1&&!posts.length)notFound();
 const categories=[...new Set(posts.flatMap(post=>post.category_slug?[post.category_slug]:[]))];
 return <><Header/><main className={styles.page}><div className={styles.inner}><header className={styles.hero}><p className={styles.eyebrow}>GyaanBucks Guides</p><h1>Guides &amp; articles</h1><p>Find practical explanations of the numbers behind everyday and business decisions. Our guides walk through formulas, examples and assumptions, so you can understand a result before using the related calculator.</p></header>{categories.length>0&&<nav className={styles.share} aria-label="Blog categories">{categories.map(slug=><Link key={slug} href={`/blog/category/${slug}`}>{slug.replace(/-/g,' ')}</Link>)}</nav>}{posts.length?<div className={styles.grid}>{posts.map(post=><BlogCard key={post.id} post={post}/>)}</div>:<section className={styles.empty}><h2>New guides are coming</h2><p>No articles have been published yet. Explore our free calculators in the meantime.</p><div className={styles.categoryChips}>{publishedCalculatorCategories.map(category=><Link key={category.id} href={category.route}>{category.name} →</Link>)}</div><Link className={styles.primaryLink} href="/tools">Browse all calculators →</Link></section>}<nav className={styles.share} aria-label="Article pagination">{page>1&&<Link href={page===2?'/blog':`/blog?page=${page-1}`}>Previous page</Link>}{rows.length>24&&<Link href={`/blog?page=${page+1}`}>Next page</Link>}</nav></div></main><Footer/></>;
}
