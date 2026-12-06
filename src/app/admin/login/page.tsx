import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/cms/auth';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { login, requestPasswordReset } from './actions';
import styles from '@/components/cms/AdminShell.module.css';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{error?:string;reset?:string}> }) {
  if (await getAdmin()) redirect('/admin');
  const params = await searchParams;
  return <main className={styles.shell}><section className={styles.login}>
    <h1>CMS administrator login</h1>
    {!hasSupabaseConfig() && <p className={styles.notice}>Supabase is not configured. Add the variables from .env.example and apply the migration before logging in.</p>}
    {params.error && <p className={styles.error} role="alert">Login was not accepted. Check the configuration, credentials, and authorized administrator profile.</p>}
    {params.reset && <p>{params.reset==='complete'?'Password updated. Sign in with the new password.':'Password recovery was requested. If an eligible account exists, Supabase will send instructions.'}</p>}
    <form action={login}><label className={styles.field}>Email<input name="email" type="email" autoComplete="username" required /></label><label className={styles.field}>Password<input name="password" type="password" autoComplete="current-password" minLength={8} required /></label><button className={styles.button}>Sign in</button></form>
    <details><summary>Forgot password?</summary><form action={requestPasswordReset}><label className={styles.field}>Administrator email<input name="email" type="email" required /></label><button className={`${styles.button} ${styles.secondary}`}>Request recovery</button></form></details>
  </section></main>;
}

