-- Apply after the original CMS migration. Public access is restricted to explicit snapshot projections.
begin;
alter table public.blog_posts add column if not exists published_calculator_ids text[];
-- Existing draft relationships cannot prove what was published. Republish reviewed links explicitly.
update public.blog_posts set published_calculator_ids = '{}' where published_calculator_ids is null;
alter table public.blog_posts alter column published_calculator_ids set default '{}';
alter table public.blog_posts alter column published_calculator_ids set not null;
drop policy if exists "public read eligible posts" on public.blog_posts;
drop policy if exists "public read blog_calculator_links" on public.blog_calculator_links;
drop policy if exists "public read blog_post_tags" on public.blog_post_tags;
drop policy if exists "public read blog_related_posts" on public.blog_related_posts;
drop policy if exists "public read blog_redirects" on public.blog_redirects;
create or replace function public.cms_public_list(p_limit integer default 24, p_offset integer default 0, p_category text default null, p_calculators text[] default null, p_search text default null, p_indexable boolean default false)
returns table(id uuid, slug text, title text, excerpt text, featured_image_url text, featured_image_alt text, author_name text, published_at timestamptz, updated_at timestamptz, category_slug text)
language sql stable security definer set search_path = '' as $$
 select p.id,p.published_slug,p.published_title,p.published_excerpt,p.published_featured_image_url,p.published_featured_image_alt,p.published_author_name,p.published_at,p.published_updated_at,c.slug
 from public.blog_posts p left join public.blog_categories c on c.id=p.published_category_id
 where p.status in ('published','scheduled') and p.published_at<=now() and (p.status<>'scheduled' or p.scheduled_for<=now())
 and (not p_indexable or p.published_is_indexable is true)
 and (p_category is null or c.slug=p_category)
 and (p_calculators is null or p.published_calculator_ids && p_calculators)
 and (p_search is null or strpos(lower(coalesce(p.published_title,'')||' '||coalesce(p.published_excerpt,'')), lower(left(p_search,80)))>0)
 order by p.published_at desc,p.id limit greatest(0,least(coalesce(p_limit,24),1000)) offset greatest(0,coalesce(p_offset,0));
$$;
create or replace function public.cms_public_article(p_slug text)
returns table(id uuid,slug text,title text,excerpt text,content_html text,seo_title text,meta_description text,featured_image_url text,featured_image_alt text,author_name text,published_at timestamptz,updated_at timestamptz,is_indexable boolean,category jsonb,calculator_ids text[])
language sql stable security definer set search_path = '' as $$
 select p.id,p.published_slug,p.published_title,p.published_excerpt,p.published_content_html,p.published_seo_title,p.published_meta_description,p.published_featured_image_url,p.published_featured_image_alt,p.published_author_name,p.published_at,coalesce(p.published_updated_at,p.published_at),p.published_is_indexable,case when c.id is null then null else jsonb_build_object('name',c.name,'slug',c.slug) end,p.published_calculator_ids
 from public.blog_posts p left join public.blog_categories c on c.id=p.published_category_id
 where p.published_slug=p_slug and p.status in ('published','scheduled') and p.published_at<=now() and (p.status<>'scheduled' or p.scheduled_for<=now());
$$;
create or replace function public.cms_public_redirect(p_slug text) returns text
language sql stable security definer set search_path = '' as $$
 select p.published_slug from public.blog_redirects r join public.blog_posts p on p.id=r.post_id where r.old_slug=p_slug and p.published_slug<>p_slug and p.status in ('published','scheduled') and p.published_at<=now() and (p.status<>'scheduled' or p.scheduled_for<=now());
$$;
revoke all on function public.cms_public_list(integer,integer,text,text[],text,boolean) from public;
revoke all on function public.cms_public_article(text) from public;
revoke all on function public.cms_public_redirect(text) from public;
grant execute on function public.cms_public_list(integer,integer,text,text[],text,boolean) to anon,authenticated;
grant execute on function public.cms_public_article(text) to anon,authenticated;
grant execute on function public.cms_public_redirect(text) to anon,authenticated;
commit;
