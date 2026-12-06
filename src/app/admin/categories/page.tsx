import AdminShell from '@/components/cms/AdminShell';
import {requireAdmin} from '@/lib/cms/auth';
import {createSupabaseServerClient} from '@/lib/supabase/server';
import {createTaxonomy, updateCategory, deleteCategory} from '../taxonomy-actions';
import styles from '@/components/cms/AdminShell.module.css';
export default async function CategoriesAdmin(){
  const admin=await requireAdmin();
  const supabase=await createSupabaseServerClient();
  const {data,error}=await supabase.from('blog_categories').select('id,name,slug,description').order('name');
  return <AdminShell email={admin.email}><h1>Blog categories</h1>
    <form action={createTaxonomy} className={styles.panel}><input type="hidden" name="kind" value="blog_categories"/><label className={styles.field}>Name<input name="name" required maxLength={100}/></label><label className={styles.field}>Slug<input name="slug" placeholder="generated-from-name"/></label><label className={styles.field}>Description<textarea name="description" maxLength={500}/></label><button className={styles.button}>Add category</button></form>
    {error?<p role="alert">Categories could not be loaded. Check CMS permissions.</p>:data?.length?data.map(item=><section key={item.id} className={styles.panel}><h2>{item.name}</h2><p>Stable slug: <code>{item.slug}</code></p><form action={updateCategory}><input type="hidden" name="id" value={item.id}/><label className={styles.field}>Name<input name="name" defaultValue={item.name} maxLength={100} required/></label><label className={styles.field}>Description<textarea name="description" defaultValue={item.description} maxLength={500}/></label><button className={styles.button}>Save category</button></form><details><summary>Delete empty category</summary><p>Categories referenced by any article or revision cannot be deleted.</p><form action={deleteCategory}><input type="hidden" name="id" value={item.id}/><label><input type="checkbox" name="confirm" value="yes" required/> Confirm deletion</label> <button type="submit">Delete category</button></form></details></section>):<p>No categories yet.</p>}
  </AdminShell>;
}
