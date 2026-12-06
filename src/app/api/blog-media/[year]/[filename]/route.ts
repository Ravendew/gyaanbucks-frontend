import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig, hasSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getAdmin } from '@/lib/cms/auth';
export const dynamic='force-dynamic';
const mime:Record<string,string>={jpg:'image/jpeg',png:'image/png',webp:'image/webp',avif:'image/avif'};
export async function GET(_request:Request,{params}:{params:Promise<{year:string;filename:string}>}){
 const {year,filename}=await params;
 if(!/^\d{4}$/.test(year)||!/^[a-f0-9-]{36}\.(jpg|png|webp|avif)$/.test(filename)||!hasSupabaseConfig())return new Response(null,{status:404});
 const path=`${year}/${filename}`;
 const {url,anonKey}=getSupabaseConfig();
 const client=createClient(url,anonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 try{
  let result=await client.storage.from('blog-media-private').download(path);
  if(result.error&&await getAdmin())result=await (await createSupabaseServerClient()).storage.from('blog-media-private').download(path);
  if(result.error||!result.data)return new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});
  return new Response(result.data,{headers:{'Content-Type':mime[filename.split('.').at(-1)??'']??'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
 }catch{return new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});}
}
