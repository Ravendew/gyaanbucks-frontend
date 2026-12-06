import Link from 'next/link';
import AdminShell from '@/components/cms/AdminShell';
import { requireAdmin } from '@/lib/cms/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import styles from '@/components/cms/AdminShell.module.css';

export default async function BlogsPage({searchParams}:{searchParams:Promise<{q?:string;status?:string}>}) {
  const admin=await requireAdmin(); const params=await searchParams; const supabase=await createSupabaseServerClient();
  let query=supabase.from('blog_posts').select('id,title,slug,status,updated_at,published_at').order('updated_at',{ascending:false}).limit(50);
  if(params.status&&['draft','published','scheduled','archived'].includes(params.status))query=query.eq('status',params.status);
  if(params.q)query=query.ilike('title',`%${params.q.replace(/[%_,()]/g,' ')}%`);
  const {data,error}=await query;
  return <AdminShell email={admin.email}><div className={styles.actions}><h1>Blogs</h1><Link className={styles.button} href="/admin/blogs/new">New article</Link></div>
    <form className={styles.actions}><input name="q" placeholder="Search titles" defaultValue={params.q}/><select name="status" defaultValue={params.status??''}><option value="">All statuses</option><option>draft</option><option>published</option><option>scheduled</option><option>archived</option></select><button className={`${styles.button} ${styles.secondary}`}>Filter</button></form>
    {error?<p className={styles.error}>{error.message}</p>:data?.length?<div className={styles.panel}><table className={styles.table}><thead><tr><th>Title</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>{data.map(post=><tr key={post.id}><td>{post.title}</td><td>{post.status}</td><td>{new Date(post.updated_at).toLocaleDateString('en-IN')}</td><td><Link href={`/admin/blogs/${post.id}/edit`}>Edit</Link></td></tr>)}</tbody></table></div>:<p className={styles.notice}>No articles match this view.</p>}
  </AdminShell>;
}
