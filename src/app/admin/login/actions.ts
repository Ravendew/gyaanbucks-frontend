'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

async function validateOrigin() {
  const headerStore = await headers();
  const origin = headerStore.get('origin');
  const host = headerStore.get('host');
  if (origin && host && new URL(origin).host !== host) throw new Error('Origin rejected');
}

export async function login(formData: FormData) {
  await validateOrigin();
  if (!hasSupabaseConfig()) redirect('/admin/login?error=configuration');
  const email = String(formData.get('email') ?? '').trim().slice(0, 254);
  const password = String(formData.get('password') ?? '');
  if (!email || password.length < 8) redirect('/admin/login?error=credentials');
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/admin/login?error=credentials');
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('admin_profiles').select('active').eq('id', user?.id ?? '').eq('active', true).maybeSingle();
  if (!profile) { await supabase.auth.signOut(); redirect('/admin/login?error=authorization'); }
  redirect('/admin');
}

export async function requestPasswordReset(formData: FormData) {
  await validateOrigin();
  if (!hasSupabaseConfig()) redirect('/admin/login?error=configuration');
  const email = String(formData.get('email') ?? '').trim().slice(0, 254);
  if (email) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${process.env.CMS_ALLOWED_ORIGIN ?? 'http://localhost:3000'}/admin/recovery/callback` });
  }
  redirect('/admin/login?reset=requested');
}

export async function logout() {
  if (hasSupabaseConfig()) { const supabase = await createSupabaseServerClient(); await supabase.auth.signOut(); }
  redirect('/admin/login');
}

