-- New uploads stay private until referenced by an eligible published snapshot.
-- Existing public media URLs remain compatible; review legacy assets separately.
begin;
alter table public.media_assets add column if not exists bucket_id text not null default 'blog-public';
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('blog-media-private','blog-media-private',false,4194304,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create or replace function public.cms_media_is_published(p_path text)
returns boolean language sql stable security definer set search_path='' as $$
 select p_path ~ '^[0-9]{4}/[a-f0-9-]{36}\.(jpg|png|webp|avif)$' and exists (
 select 1 from public.blog_posts p where p.status in ('published','scheduled') and p.published_at<=now()
 and (p.status<>'scheduled' or p.scheduled_for<=now())
 and (p.published_featured_image_url='/api/blog-media/'||p_path
 or strpos(coalesce(p.published_content_html,''),'src="/api/blog-media/'||p_path||'"')>0));
$$;
revoke all on function public.cms_media_is_published(text) from public;
grant execute on function public.cms_media_is_published(text) to anon,authenticated;
drop policy if exists "cms private media read" on storage.objects;
create policy "cms private media read" on storage.objects for select using (bucket_id='blog-media-private' and (public.is_cms_admin() or public.cms_media_is_published(name)));
drop policy if exists "cms private media insert" on storage.objects;
create policy "cms private media insert" on storage.objects for insert to authenticated with check (bucket_id='blog-media-private' and public.is_cms_admin());
drop policy if exists "cms private media delete" on storage.objects;
create policy "cms private media delete" on storage.objects for delete to authenticated using (bucket_id='blog-media-private' and public.is_cms_admin());
commit;
