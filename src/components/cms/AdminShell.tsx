import Link from 'next/link';
import { logout } from '@/app/admin/login/actions';
import styles from './AdminShell.module.css';

const links = [
  ['/admin','Dashboard'], ['/admin/blogs','Blogs'], ['/admin/categories','Categories'],
  ['/admin/tags','Tags'], ['/admin/media','Media Library'], ['/admin/internal-links','Internal Links'],
  ['/admin/seo','SEO Management'], ['/admin/settings','Settings'],
] as const;

export default function AdminShell({ children, email }: { children: React.ReactNode; email: string }) {
  return <div className={styles.shell}>
    <header className={styles.top}><Link href="/admin">GyaanBucks CMS</Link><span>{email}</span></header>
    <div className={styles.grid}><aside className={styles.sidebar}><nav aria-label="CMS navigation">
      {links.map(([href,label]) => <Link key={href} href={href}>{label}</Link>)}
      <form action={logout}><button className={styles.logout}>Logout</button></form>
    </nav></aside><main className={styles.content}>{children}</main></div>
  </div>;
}

