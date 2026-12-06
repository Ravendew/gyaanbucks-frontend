'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/cms/auth';
import { normalizeSlug, sanitizeArticleHtml, isSafePublicUrl } from '@/lib/cms/security';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { publishedCalculators } from '@/data/calculatorRegistry';
import { proposedBusinessCalculators } from '@/data/businessCalculatorPlan';

const validCalculatorIds = new Set([
  ...publishedCalculators.map(item=>item.id),
  ...proposedBusinessCalculators.filter(item=>item.implementationStatus==='implemented').map(item=>item.id),
]);

function value(form:FormData,key:string,max=10000){return String(form.get(key)??'').trim().slice(0,max);}
function invalidate(slug?:string, oldSlug?:string) {
  revalidateTag('blog-posts',{expire:0}); revalidatePath('/categories/[slug]','page'); revalidatePath('/blog/category/[slug]','page'); revalidatePath('/tools','layout'); revalidatePath('/'); revalidatePath('/blog'); revalidatePath('/sitemap.xml');
  if(slug) revalidatePath(`/blog/${slug}`); if(oldSlug&&oldSlug!==slug) revalidatePath(`/blog/${oldSlug}`);
}

export async function savePost(formData:FormData) {
  const admin=await requireAdmin(); const supabase=await createSupabaseServerClient();
  const id=value(formData,'id',100); const intent=value(formData,'intent',20); const title=value(formData,'title',180); const slug=normalizeSlug(value(formData,'slug',160));
  if(!title||!slug) throw new Error('A valid title and slug are required.');
  const contentHtml=sanitizeArticleHtml(value(formData,'content_html',500000));
  let contentJson:unknown={}; try{contentJson=JSON.parse(value(formData,'content_json',500000)||'{}');}catch{throw new Error('Editor document is invalid.');}
  const selected=[...new Set(formData.getAll('calculator_ids').map(String).filter(item=>validCalculatorIds.has(item)))];
  const base={title,slug,primary_keyword:value(formData,'primary_keyword',120)||null,secondary_keywords:value(formData,'secondary_keywords',1000).split(',').map(v=>v.trim()).filter(Boolean).slice(0,20),excerpt:value(formData,'excerpt',320),content_html:contentHtml,content_json:contentJson,author_name:value(formData,'author_name',100),category_id:value(formData,'category_id',100)||null,seo_title:value(formData,'seo_title',70)||null,meta_description:value(formData,'meta_description',170)||null,featured_image_url:value(formData,'featured_image_url',1000)||null,featured_image_alt:value(formData,'featured_image_alt',250)||null,is_indexable:formData.get('is_indexable')==='on',updated_by:admin.id,updated_at:new Date().toISOString()};
  if(base.featured_image_url && (!/^(https:\/\/|\/api\/blog-media\/[0-9]{4}\/[a-f0-9-]{36}\.(jpg|png|webp|avif)$)/i.test(base.featured_image_url) || !isSafePublicUrl(base.featured_image_url)))throw new Error('Featured image must use an uploaded media URL or a safe HTTPS URL.');
  const {data:previous,error:previousError}=id?await supabase.from('blog_posts').select('*').eq('id',id).maybeSingle():{data:null,error:null}; if(previousError||(id&&!previous))throw new Error('Article could not be loaded.');
  if(!['draft','publish','schedule'].includes(intent))throw new Error('Invalid action.');
  const publishing=intent==='publish'; const scheduling=intent==='schedule'; const now=new Date().toISOString(); const scheduleInput=value(formData,'scheduled_for',40); const scheduledFor=scheduleInput?new Date(scheduleInput).toISOString():null;
  if(scheduling&&previous?.status==='published')throw new Error('Unpublish the current article before scheduling a replacement.');
  if(scheduling&&(!scheduledFor||scheduledFor<=now))throw new Error('Choose a future schedule time.');
  if((publishing||scheduling)&&(!base.author_name||!base.excerpt||!contentHtml.replace(/<[^>]+>/g,'').trim()))throw new Error('Author, excerpt and article content are required.');
  const snapshot={published_slug:slug,published_title:title,published_excerpt:base.excerpt,published_content_html:contentHtml,published_content_json:contentJson,published_category_id:base.category_id,published_author_name:base.author_name,published_featured_image_url:base.featured_image_url,published_featured_image_alt:base.featured_image_alt,published_seo_title:base.seo_title,published_meta_description:base.meta_description,published_is_indexable:base.is_indexable,published_updated_at:now,published_calculator_ids:selected};
  const payload=publishing?{...base,...snapshot,status:'published',scheduled_for:null,published_at:previous?.published_at??now}:scheduling?{...base,...snapshot,status:'scheduled',scheduled_for:scheduledFor,published_at:scheduledFor}:{...base,status:previous?.status??'draft'};
  const expectedUpdatedAt=value(formData,'expected_updated_at',64);
  if(id&&!expectedUpdatedAt) throw new Error('Reload the editor before saving.');
  const {data:postId,error:saveError}=await supabase.rpc('cms_save_post_atomic',{p_id:id||null,p_expected_updated_at:expectedUpdatedAt||null,p_payload:payload,p_calculator_ids:selected,p_intent:intent});
  if(saveError||typeof postId!=='string') throw new Error(saveError?.message??'Article could not be saved.');
  invalidate(slug,previous?.published_slug); redirect(`/admin/blogs/${postId}/edit?saved=1`);
}

export async function changePostStatus(formData:FormData) {
  const admin=await requireAdmin(); const supabase=await createSupabaseServerClient(); const id=value(formData,'id',100); const status=value(formData,'status',20);
  if(!['draft','archived'].includes(status)) throw new Error('Unsupported status change.');
  const {data:post}=await supabase.from('blog_posts').select('published_slug').eq('id',id).single();
  const {error}=await supabase.from('blog_posts').update({status,updated_by:admin.id,updated_at:new Date().toISOString()}).eq('id',id);
  if(error) throw new Error(error.message);
  await supabase.from('admin_audit_logs').insert({admin_id:admin.id,action:`set_${status}`,entity_type:'blog_post',entity_id:id});
  invalidate(undefined,post?.published_slug); redirect('/admin/blogs');
}

export async function duplicatePost(formData:FormData) {
  const admin=await requireAdmin(); const supabase=await createSupabaseServerClient(); const id=value(formData,'id',100);
  const {data,error}=await supabase.from('blog_posts').select('*').eq('id',id).single(); if(error)throw new Error(error.message);
  const copy={...data,id:undefined,title:`${data.title} (Copy)`,slug:`${data.slug}-copy-${Date.now().toString().slice(-6)}`,status:'draft',published_slug:null,published_title:null,published_content_html:null,published_content_json:null,published_at:null,published_calculator_ids:[],created_by:admin.id,updated_by:admin.id,created_at:undefined,updated_at:undefined};
  const {data:created,error:createError}=await supabase.from('blog_posts').insert(copy).select('id').single(); if(createError)throw new Error(createError.message);
  await supabase.from('admin_audit_logs').insert({admin_id:admin.id,action:'duplicate_post',entity_type:'blog_post',entity_id:created.id,metadata:{source_id:id}}); redirect(`/admin/blogs/${created.id}/edit`);
}

export async function restoreRevision(formData:FormData) {
  await requireAdmin(); const supabase=await createSupabaseServerClient(); const id=value(formData,'id',100); const revisionId=value(formData,'revision_id',100);
  const {data:revision,error}=await supabase.from('blog_revisions').select('snapshot').eq('id',revisionId).eq('post_id',id).single(); if(error)throw new Error(error.message);
  const snapshot=revision.snapshot as Record<string,unknown>; const allowed=['title','slug','excerpt','content_html','content_json','category_id','author_name','featured_image_url','featured_image_alt','primary_keyword','secondary_keywords','seo_title','meta_description','og_title','og_description','social_image_url','is_indexable','is_featured']; const restored=Object.fromEntries(allowed.filter(key=>key in snapshot).map(key=>[key,snapshot[key]]));
  const {data:current,error:currentError}=await supabase.from('blog_posts').select('updated_at').eq('id',id).single();
  if(currentError||!current)throw new Error('Article could not be loaded.');
  const {data:links,error:linkError}=await supabase.from('blog_calculator_links').select('calculator_id').eq('post_id',id).order('display_order');
  if(linkError)throw new Error(linkError.message);
  // Older revisions have no captured relationship list. Keep existing draft links for those revisions.
  const ids=Array.isArray(snapshot._calculator_ids)?snapshot._calculator_ids:(links??[]).map(link=>link.calculator_id);
  const selected=[...new Set(ids.filter((item):item is string=>typeof item==='string'&&validCalculatorIds.has(item)))];
  if(typeof restored.content_html==='string')restored.content_html=sanitizeArticleHtml(restored.content_html);
  const {error:updateError}=await supabase.rpc('cms_save_post_atomic',{p_id:id,p_expected_updated_at:current.updated_at,p_payload:restored,p_calculator_ids:selected,p_intent:'draft'});
  if(updateError)throw new Error(updateError.message);
  redirect(`/admin/blogs/${id}/edit?restored=1`);
}
