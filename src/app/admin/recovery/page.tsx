import { requireAdmin } from '@/lib/cms/auth';
import { updatePassword } from './actions';
import styles from '@/components/cms/AdminShell.module.css';
export default async function RecoveryPage({searchParams}:{searchParams:Promise<{error?:string}>}){
 await requireAdmin();const {error}=await searchParams;
 return <main className={styles.shell}><section className={styles.login}><h1>Set a new administrator password</h1>{error&&<p role="alert" className={styles.error}>Unable to update the password. Use matching passwords of 12–128 characters and try again.</p>}<form action={updatePassword}><label className={styles.field}>New password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label><label className={styles.field}>Confirm password<input name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label><button className={styles.button}>Update password</button></form></section></main>;
}
