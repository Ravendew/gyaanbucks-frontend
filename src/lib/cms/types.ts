export type BlogStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export type PublicBlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_html: string;
  seo_title: string | null;
  meta_description: string | null;
  featured_image_url: string | null;
  featured_image_alt: string | null;
  author_name: string;
  published_at: string;
  updated_at: string;
  is_indexable: boolean;
  category: { name: string; slug: string } | null;
  calculator_ids: string[];
};

export type BlogSummary = Pick<
  PublicBlogPost,
  'id' | 'slug' | 'title' | 'excerpt' | 'featured_image_url' | 'featured_image_alt' | 'author_name' | 'published_at'
> & { updated_at?: string; category_slug?: string | null };

