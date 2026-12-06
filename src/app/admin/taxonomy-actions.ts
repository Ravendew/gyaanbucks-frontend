'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/cms/auth';
import { normalizeSlug } from '@/lib/cms/security';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function createTaxonomy(formData:FormData){const admin=await requireAdmin();const kind=String(formData.get('kind'));if(!['blog_categories','blog_tags'].includes(kind))throw new Error('Invalid taxonomy');const name=String(formData.get('name')??'').trim().slice(0,100);const slug=normalizeSlug(String(formData.get('slug')??'').trim()||name);if(!name||!slug)throw new Error('Name and slug required');const supabase=await createSupabaseServerClient();const {error}=await supabase.from(kind).insert({name,slug,...(kind==='blog_categories'?{description:String(formData.get('description')??'').trim().slice(0,500)}:{})});if(error)throw new Error(error.message);await supabase.from('admin_audit_logs').insert({admin_id:admin.id,action:'create_taxonomy',entity_type:kind,metadata:{slug}});revalidatePath(kind==='blog_tags'?'/admin/tags':'/admin/categories');}


// Slugs remain immutable to preserve existing article category URLs.
export async function updateCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const name = String(formData.get('name') ?? '').trim().slice(0,100);
  const description = String(formData.get('description') ?? '').trim().slice(0,500);
  if (!name || !/^[a-f0-9-]{36}$/i.test(id)) throw new Error('Valid category and name required');
  const supabase = await createSupabaseServerClient();
  const {error} = await supabase.rpc('cms_update_category', {p_id:id,p_name:name,p_description:description});
  if (error) throw new Error(error.message);
  refreshCategories();
}
export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!/^[a-f0-9-]{36}$/i.test(id) || formData.get('confirm') !== 'yes') throw new Error('Explicit deletion confirmation required');
  const supabase = await createSupabaseServerClient();
  const {error} = await supabase.rpc('cms_delete_empty_category', {p_id:id});
  if (error) throw new Error(error.message);
  refreshCategories();
}
function refreshCategories() {
  revalidateTag('blog-posts',{expire:0});
  for (const route of ['/admin/categories','/admin','/blog','/','/sitemap.xml']) revalidatePath(route);
  revalidatePath('/blog/[slug]','page');
  revalidatePath('/blog/category/[slug]','page');
  revalidatePath('/categories/[slug]','page');
  revalidatePath('/tools','layout');
}
