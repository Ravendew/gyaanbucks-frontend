import AdminShell from '@/components/cms/AdminShell';
import { requireAdmin } from '@/lib/cms/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import styles from '@/components/cms/AdminShell.module.css';

export default async function AdminDashboard() {
  const admin = await requireAdmin(); const supabase = await createSupabaseServerClient();
  const statuses = ['published','draft','scheduled','archived'] as const;
  const counts = await Promise.all(statuses.map(async status => (await supabase.from('blog_posts').select('*',{count:'exact',head:true}).eq('status',status)).count ?? 0));
  const categoryCount = (await supabase.from('blog_categories').select('*',{count:'exact',head:true})).count ?? 0;
  return <AdminShell email={admin.email}><h1>Dashboard</h1><div className={styles.cards}>
    {statuses.map((status,index)=><div className={styles.card} key={status}><span>{status[0].toUpperCase()+status.slice(1)}</span><strong>{counts[index]}</strong></div>)}
    <div className={styles.card}><span>Blog categories</span><strong>{categoryCount}</strong></div>
  </div><p className={styles.notice}>Metrics are live database counts. SEO and link audit details are available in their dedicated modules.</p></AdminShell>;
}
