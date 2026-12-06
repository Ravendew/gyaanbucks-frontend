import 'server-only';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getPublishedPosts } from './queries';
export async function getEditorOptions(){
 const client=await createSupabaseServerClient();
 const [{data},posts]=await Promise.all([client.from('media_assets').select('id,storage_path,bucket_id,original_name,alt_text').order('created_at',{ascending:false}).limit(100),getPublishedPosts(100)]);
 return {media:(data??[]).map(row=>({id:row.id,name:row.original_name,alt:row.alt_text??'',url:row.bucket_id==='blog-media-private'?`/api/blog-media/${row.storage_path}`:client.storage.from('blog-public').getPublicUrl(row.storage_path).data.publicUrl})),articles:posts.map(post=>({id:post.id,name:post.title,route:`/blog/${post.slug}`}))};
}
