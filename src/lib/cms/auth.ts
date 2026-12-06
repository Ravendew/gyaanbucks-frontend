import 'server-only';

import { redirect } from 'next/navigation';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function getAdmin() {
  if (!hasSupabaseConfig()) return null;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('admin_profiles')
    .select('id, display_name, role, active')
    .eq('id', user.id)
    .eq('active', true)
    .maybeSingle();
  return data ? { ...data, email: user.email ?? '' } : null;
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

