import { getEditorOptions } from '@/lib/cms/editorOptions';
import AdminShell from '@/components/cms/AdminShell';
import AdminPostEditor from '@/components/cms/AdminPostEditor';
import { requireAdmin } from '@/lib/cms/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { cmsCalculatorOptions } from '@/lib/cms/adminOptions';
import { savePost } from '../actions';

export default async function NewBlogPage(){const admin=await requireAdmin();const supabase=await createSupabaseServerClient();const {data}=await supabase.from('blog_categories').select('id,name').order('name');const editorOptions=await getEditorOptions();return <AdminShell email={admin.email}><h1>New article</h1><AdminPostEditor action={savePost} categories={data??[]} calculators={cmsCalculatorOptions} {...editorOptions}/></AdminShell>;}

