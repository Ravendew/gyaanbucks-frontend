-- GyaanBucks CMS: non-destructive, idempotent schema.
create extension if not exists pgcrypto;

create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 100),
  role text not null default 'editor' check (role in ('editor','administrator')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_cms_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.admin_profiles where id = auth.uid() and active) $$;
revoke all on function public.is_cms_admin() from public;
grant execute on function public.is_cms_admin() to authenticated, anon;

create table if not exists public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 100),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.blog_tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  title text not null default '', slug text not null,
  excerpt text not null default '', content_json jsonb not null default '{}'::jsonb,
  content_html text not null default '', category_id uuid references public.blog_categories(id) on delete set null,
  author_name text not null default '', featured_image_url text, featured_image_alt text,
  primary_keyword text, secondary_keywords text[] not null default '{}',
  seo_title text, meta_description text, og_title text, og_description text, social_image_url text,
  is_indexable boolean not null default true, is_featured boolean not null default false,
  scheduled_for timestamptz,
  published_slug text unique, published_title text, published_excerpt text,
  published_content_json jsonb, published_content_html text, published_category_id uuid references public.blog_categories(id) on delete set null,
  published_author_name text, published_featured_image_url text, published_featured_image_alt text,
  published_seo_title text, published_meta_description text, published_og_title text,
  published_og_description text, published_social_image_url text,
  published_is_indexable boolean, published_at timestamptz, published_updated_at timestamptz,
  created_by uuid references auth.users(id), updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint blog_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint scheduled_requires_time check (status <> 'scheduled' or scheduled_for is not null),
  constraint published_requires_snapshot check (status not in ('published','scheduled') or (published_slug is not null and published_title is not null and published_content_html is not null and published_at is not null))
);
create unique index if not exists blog_posts_draft_slug_unique on public.blog_posts(slug);
create index if not exists blog_posts_public_idx on public.blog_posts(status, published_at desc) where status = 'published';
create index if not exists blog_posts_category_idx on public.blog_posts(category_id);

create table if not exists public.blog_post_tags (
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  tag_id uuid not null references public.blog_tags(id) on delete cascade,
  primary key(post_id, tag_id)
);
create table if not exists public.blog_calculator_links (
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  calculator_id text not null check (calculator_id ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  display_order integer not null default 0 check (display_order >= 0),
  primary key(post_id, calculator_id)
);
create index if not exists blog_calculator_reverse_idx on public.blog_calculator_links(calculator_id, post_id);
create table if not exists public.blog_related_posts (
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  related_post_id uuid not null references public.blog_posts(id) on delete cascade,
  display_order integer not null default 0,
  primary key(post_id, related_post_id), check(post_id <> related_post_id)
);
create table if not exists public.blog_revisions (
  id uuid primary key default gen_random_uuid(), post_id uuid not null references public.blog_posts(id) on delete cascade,
  snapshot jsonb not null, created_by uuid references auth.users(id), created_at timestamptz not null default now()
);
create index if not exists blog_revisions_post_idx on public.blog_revisions(post_id, created_at desc);
create table if not exists public.blog_redirects (
  id uuid primary key default gen_random_uuid(), old_slug text not null unique, new_slug text not null,
  post_id uuid references public.blog_posts(id) on delete cascade, created_at timestamptz not null default now(),
  check(old_slug <> new_slug)
);
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(), storage_path text not null unique,
  original_name text not null, mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp','image/avif')),
  byte_size bigint not null check (byte_size between 1 and 10485760), width integer, height integer,
  alt_text text not null default '', caption text not null default '', uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key, admin_id uuid references auth.users(id),
  action text not null, entity_type text not null, entity_id text, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_created_idx on public.admin_audit_logs(created_at desc);

alter table public.admin_profiles enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_tags enable row level security;
alter table public.blog_posts enable row level security;
alter table public.blog_post_tags enable row level security;
alter table public.blog_calculator_links enable row level security;
alter table public.blog_related_posts enable row level security;
alter table public.blog_revisions enable row level security;
alter table public.blog_redirects enable row level security;
alter table public.media_assets enable row level security;
alter table public.admin_audit_logs enable row level security;

drop policy if exists "admins read own profiles" on public.admin_profiles;
create policy "admins read own profiles" on public.admin_profiles for select using (id = auth.uid() and active);
drop policy if exists "admins manage categories" on public.blog_categories;
create policy "admins manage categories" on public.blog_categories for all using (public.is_cms_admin()) with check (public.is_cms_admin());
drop policy if exists "public read categories" on public.blog_categories;
create policy "public read categories" on public.blog_categories for select using (true);
drop policy if exists "admins manage tags" on public.blog_tags;
create policy "admins manage tags" on public.blog_tags for all using (public.is_cms_admin()) with check (public.is_cms_admin());
drop policy if exists "public read tags" on public.blog_tags;
create policy "public read tags" on public.blog_tags for select using (true);
drop policy if exists "admins manage posts" on public.blog_posts;
create policy "admins manage posts" on public.blog_posts for all using (public.is_cms_admin()) with check (public.is_cms_admin());
drop policy if exists "public read eligible posts" on public.blog_posts;
create policy "public read eligible posts" on public.blog_posts for select using ((status = 'published' and published_at <= now()) or (status = 'scheduled' and scheduled_for <= now()));

do $$ declare t text; begin
  foreach t in array array['blog_post_tags','blog_calculator_links','blog_related_posts','blog_redirects'] loop
    execute format('drop policy if exists "admins manage %s" on public.%I', t, t);
    execute format('create policy "admins manage %s" on public.%I for all using (public.is_cms_admin()) with check (public.is_cms_admin())', t, t);
  end loop;
end $$;
drop policy if exists "public read blog_post_tags" on public.blog_post_tags;
create policy "public read blog_post_tags" on public.blog_post_tags for select using (exists(select 1 from public.blog_posts p where p.id=post_id and ((p.status='published' and p.published_at<=now()) or (p.status='scheduled' and p.scheduled_for<=now()))));
drop policy if exists "public read blog_calculator_links" on public.blog_calculator_links;
create policy "public read blog_calculator_links" on public.blog_calculator_links for select using (exists(select 1 from public.blog_posts p where p.id=post_id and ((p.status='published' and p.published_at<=now()) or (p.status='scheduled' and p.scheduled_for<=now()))));
drop policy if exists "public read blog_related_posts" on public.blog_related_posts;
create policy "public read blog_related_posts" on public.blog_related_posts for select using (exists(select 1 from public.blog_posts p join public.blog_posts r on r.id=related_post_id where p.id=post_id and p.published_at<=now() and r.published_at<=now() and p.status in ('published','scheduled') and r.status in ('published','scheduled')));
drop policy if exists "public read blog_redirects" on public.blog_redirects;
create policy "public read blog_redirects" on public.blog_redirects for select using (exists(select 1 from public.blog_posts p where p.id=post_id and p.status in ('published','scheduled') and p.published_at<=now()));
drop policy if exists "admins manage revisions" on public.blog_revisions;
create policy "admins manage revisions" on public.blog_revisions for all using (public.is_cms_admin()) with check (public.is_cms_admin());
drop policy if exists "admins manage media" on public.media_assets;
create policy "admins manage media" on public.media_assets for all using (public.is_cms_admin()) with check (public.is_cms_admin());
drop policy if exists "admins read audit" on public.admin_audit_logs;
create policy "admins read audit" on public.admin_audit_logs for select using (public.is_cms_admin());
drop policy if exists "admins insert audit" on public.admin_audit_logs;
create policy "admins insert audit" on public.admin_audit_logs for insert with check (public.is_cms_admin() and admin_id = auth.uid());

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('blog-public', 'blog-public', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "admins upload blog media" on storage.objects;
create policy "admins upload blog media" on storage.objects for insert to authenticated
with check (bucket_id = 'blog-public' and public.is_cms_admin());
drop policy if exists "admins update blog media" on storage.objects;
create policy "admins update blog media" on storage.objects for update to authenticated
using (bucket_id = 'blog-public' and public.is_cms_admin()) with check (bucket_id = 'blog-public' and public.is_cms_admin());
drop policy if exists "admins delete blog media" on storage.objects;
create policy "admins delete blog media" on storage.objects for delete to authenticated
using (bucket_id = 'blog-public' and public.is_cms_admin());
drop policy if exists "public read blog media" on storage.objects;
create policy "public read blog media" on storage.objects for select using (bucket_id = 'blog-public');

-- Bootstrap intentionally requires a manual, reviewed insert tying an existing auth.users UUID
-- to admin_profiles. Public registration remains disabled in Supabase Authentication settings.
