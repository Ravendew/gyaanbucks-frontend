import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { getSupabaseConfig, hasSupabaseConfig } from '@/lib/supabase/config';
import type { BlogSummary, PublicBlogPost } from './types';

// Public data must never use an administrator's cookies or select editable rows.
function publicClient() {
  const { url, anonKey } = getSupabaseConfig();
  return createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
type Filters = { p_limit: number; p_offset?: number; p_category?: string; p_calculators?: string[]; p_search?: string; p_indexable?: boolean };
async function list(filters: Filters): Promise<BlogSummary[]> {
  if (!hasSupabaseConfig()) return [];
  try {
    const { data, error } = await publicClient().rpc('cms_public_list', filters);
    if (error) throw error;
    return (data ?? []) as BlogSummary[];
  } catch { console.error('Public CMS list unavailable'); return []; }
}
export const getPublishedPosts = unstable_cache(async (limit: number, offset = 0, indexable = false) => list({ p_limit: limit, p_offset: offset, p_indexable: indexable }), ['cms-public-list-v2'], { revalidate: 60, tags: ['blog-posts'] });
export const getPublishedPostsByCategory = unstable_cache(async (slug: string, indexable = false) => list({ p_limit: 50, p_category: slug, p_indexable: indexable }), ['cms-category-v2'], { revalidate: 60, tags: ['blog-posts'] });
export const getPublishedPostsForCalculators = unstable_cache(async (ids: string[]) => ids.length ? list({ p_limit: 6, p_calculators: ids }) : [], ['cms-calculator-guides-v2'], { revalidate: 60, tags: ['blog-posts'] });
export async function searchPublishedPosts(query: string) {
  const normalized = query.trim().slice(0,80);
  return normalized ? list({ p_limit: 8, p_search: normalized }) : [];
}
export async function getPublishedPost(slug: string): Promise<PublicBlogPost | null> {
  if (!hasSupabaseConfig()) return null;
  try { const {data,error}=await publicClient().rpc('cms_public_article',{p_slug:slug}).maybeSingle(); if(error)throw error; return data as PublicBlogPost|null; } catch { console.error('Public CMS article unavailable'); return null; }
}
export async function getBlogRedirect(slug: string): Promise<string|null> {
  if (!hasSupabaseConfig()) return null;
  try { const {data,error}=await publicClient().rpc('cms_public_redirect',{p_slug:slug}); if(error)throw error; return typeof data==='string'&&data!==slug?data:null; } catch { return null; }
}
