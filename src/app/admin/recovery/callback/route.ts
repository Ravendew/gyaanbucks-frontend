import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/config';
export async function GET(request:NextRequest) {
  const origin=process.env.CMS_ALLOWED_ORIGIN || request.nextUrl.origin;
  const failure=new URL('/admin/login?error=recovery',origin);
  const code=request.nextUrl.searchParams.get('code');
  if(!code || !hasSupabaseConfig())return NextResponse.redirect(failure);
  const supabase=await createSupabaseServerClient();
  const {error}=await supabase.auth.exchangeCodeForSession(code);
  if(error)return NextResponse.redirect(failure);
  const {data:{user}}=await supabase.auth.getUser();
  const {data:admin}=await supabase.from('admin_profiles').select('id').eq('id',user?.id??'').eq('active',true).maybeSingle();
  if(!admin){await supabase.auth.signOut();return NextResponse.redirect(failure);}
  return NextResponse.redirect(new URL('/admin/recovery',origin));
}
