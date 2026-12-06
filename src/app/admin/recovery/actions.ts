 'use server';
import { requireAdmin } from '@/lib/cms/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
export async function updatePassword(form:FormData){
  await requireAdmin();
  const password=String(form.get('password')??'');
  if(password.length<12 || password.length>128 || password!==form.get('confirm'))redirect('/admin/recovery?error=validation');
  const supabase=await createSupabaseServerClient();
  const {error}=await supabase.auth.updateUser({password});
  if(error)redirect('/admin/recovery?error=update');
  await supabase.auth.signOut();
  redirect('/admin/login?reset=complete');
}
