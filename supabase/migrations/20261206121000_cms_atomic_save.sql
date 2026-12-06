-- Atomic CMS save, revision, relationships, redirect and audit. Existing content is not modified by migration.
BEGIN;
CREATE OR REPLACE FUNCTION public.cms_save_post_atomic(p_id uuid,p_expected_updated_at timestamptz,p_payload jsonb,p_calculator_ids text[],p_intent text)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE old_row public.blog_posts%ROWTYPE; new_row public.blog_posts%ROWTYPE; saved_id uuid; has_old boolean := false;
BEGIN
 IF NOT public.is_cms_admin() THEN RAISE EXCEPTION 'Unauthorized' USING ERRCODE='42501'; END IF;
 IF p_intent NOT IN ('draft','publish','schedule') OR p_intent IS NULL THEN RAISE EXCEPTION 'Invalid intent'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' THEN RAISE EXCEPTION 'Invalid payload'; END IF;
 IF p_calculator_ids IS NULL OR cardinality(p_calculator_ids)>56 OR EXISTS (SELECT 1 FROM unnest(p_calculator_ids) AS x(id) WHERE x.id IS NULL OR x.id !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$') THEN RAISE EXCEPTION 'Invalid calculator relationships'; END IF;
 -- Serialize CMS saves to protect cross-column slug reservations among this RPC's callers.
 PERFORM pg_catalog.pg_advisory_xact_lock(2612061201::bigint);
 IF p_id IS NOT NULL THEN
   SELECT * INTO old_row FROM public.blog_posts WHERE id=p_id FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Article not found'; END IF;
   has_old := true;
   IF old_row.updated_at IS DISTINCT FROM p_expected_updated_at THEN RAISE EXCEPTION 'Article changed; reload before saving'; END IF;
 END IF;
 -- Draft edits cannot modify a published snapshot, including its status and schedule.
 IF p_intent='draft' THEN
   p_payload := p_payload - ARRAY['published_slug','published_title','published_excerpt','published_content_html','published_content_json','published_category_id','published_author_name','published_featured_image_url','published_featured_image_alt','published_seo_title','published_meta_description','published_is_indexable','published_updated_at','published_calculator_ids','scheduled_for','published_at','status']::text[];
 END IF;
 new_row := jsonb_populate_record(old_row,p_payload);
 new_row.updated_by := auth.uid(); new_row.updated_at := now();
 IF p_intent='draft' THEN new_row.status := CASE WHEN has_old THEN old_row.status ELSE 'draft' END;
 ELSIF p_intent='publish' THEN new_row.status := 'published'; new_row.scheduled_for := NULL; new_row.published_calculator_ids := p_calculator_ids;
 ELSE
   IF has_old AND old_row.status='published' THEN RAISE EXCEPTION 'Unpublish before scheduling'; END IF;
   IF new_row.scheduled_for IS NULL OR new_row.scheduled_for<=now() THEN RAISE EXCEPTION 'Schedule must be in future'; END IF;
   new_row.status := 'scheduled'; new_row.published_calculator_ids := p_calculator_ids;
 END IF;
 IF EXISTS(SELECT 1 FROM public.blog_posts b WHERE b.id IS DISTINCT FROM p_id AND (b.slug=new_row.slug OR b.published_slug=new_row.slug)) OR EXISTS(SELECT 1 FROM public.blog_redirects r WHERE r.old_slug=new_row.slug AND r.post_id IS DISTINCT FROM p_id) THEN RAISE EXCEPTION 'Slug already reserved'; END IF;
 IF has_old THEN
   INSERT INTO public.blog_revisions(post_id,snapshot,created_by)
   VALUES(p_id,to_jsonb(old_row)||jsonb_build_object('_calculator_ids',coalesce((SELECT jsonb_agg(l.calculator_id ORDER BY l.display_order) FROM public.blog_calculator_links l WHERE l.post_id=p_id),'[]'::jsonb)),auth.uid());
   UPDATE public.blog_posts SET
     title=new_row.title,
     slug=new_row.slug,
     primary_keyword=new_row.primary_keyword,
     secondary_keywords=new_row.secondary_keywords,
     excerpt=new_row.excerpt,
     content_html=new_row.content_html,
     content_json=new_row.content_json,
     author_name=new_row.author_name,
     category_id=new_row.category_id,
     seo_title=new_row.seo_title,
     meta_description=new_row.meta_description,
     featured_image_url=new_row.featured_image_url,
     featured_image_alt=new_row.featured_image_alt,
     is_indexable=new_row.is_indexable,
     updated_by=new_row.updated_by,
     updated_at=new_row.updated_at,
     status=new_row.status,
     published_slug=new_row.published_slug,
     published_title=new_row.published_title,
     published_excerpt=new_row.published_excerpt,
     published_content_html=new_row.published_content_html,
     published_content_json=new_row.published_content_json,
     published_category_id=new_row.published_category_id,
     published_author_name=new_row.published_author_name,
     published_featured_image_url=new_row.published_featured_image_url,
     published_featured_image_alt=new_row.published_featured_image_alt,
     published_seo_title=new_row.published_seo_title,
     published_meta_description=new_row.published_meta_description,
     published_is_indexable=new_row.published_is_indexable,
     published_updated_at=new_row.published_updated_at,
     published_calculator_ids=new_row.published_calculator_ids,
     scheduled_for=new_row.scheduled_for,
     published_at=new_row.published_at
   WHERE id=p_id RETURNING id INTO saved_id;
 ELSE
   INSERT INTO public.blog_posts(title,slug,primary_keyword,secondary_keywords,excerpt,content_html,content_json,author_name,category_id,seo_title,meta_description,featured_image_url,featured_image_alt,is_indexable,updated_by,updated_at,status,published_slug,published_title,published_excerpt,published_content_html,published_content_json,published_category_id,published_author_name,published_featured_image_url,published_featured_image_alt,published_seo_title,published_meta_description,published_is_indexable,published_updated_at,published_calculator_ids,scheduled_for,published_at,created_by) VALUES(new_row.title,new_row.slug,new_row.primary_keyword,new_row.secondary_keywords,new_row.excerpt,new_row.content_html,new_row.content_json,new_row.author_name,new_row.category_id,new_row.seo_title,new_row.meta_description,new_row.featured_image_url,new_row.featured_image_alt,new_row.is_indexable,new_row.updated_by,new_row.updated_at,new_row.status,new_row.published_slug,new_row.published_title,new_row.published_excerpt,new_row.published_content_html,new_row.published_content_json,new_row.published_category_id,new_row.published_author_name,new_row.published_featured_image_url,new_row.published_featured_image_alt,new_row.published_seo_title,new_row.published_meta_description,new_row.published_is_indexable,new_row.published_updated_at,coalesce(new_row.published_calculator_ids,'{}'::text[]),new_row.scheduled_for,new_row.published_at,auth.uid()) RETURNING id INTO saved_id;
 END IF;
 DELETE FROM public.blog_calculator_links WHERE post_id=saved_id;
 INSERT INTO public.blog_calculator_links(post_id,calculator_id,display_order)
 SELECT saved_id,x.id,(x.ord-1)::integer FROM unnest(p_calculator_ids) WITH ORDINALITY AS x(id,ord);
 IF p_intent IN ('publish','schedule') AND has_old AND old_row.published_slug IS NOT NULL AND old_row.published_slug<>new_row.slug THEN
   INSERT INTO public.blog_redirects(old_slug,new_slug,post_id) VALUES(old_row.published_slug,new_row.slug,saved_id)
   ON CONFLICT(old_slug) DO UPDATE SET new_slug=excluded.new_slug WHERE public.blog_redirects.post_id=excluded.post_id;
   IF NOT FOUND THEN RAISE EXCEPTION 'Redirect slug already reserved'; END IF;
 END IF;
 IF p_intent IN ('publish','schedule') THEN DELETE FROM public.blog_redirects WHERE old_slug=new_row.slug AND post_id=saved_id; END IF;
 INSERT INTO public.admin_audit_logs(admin_id,action,entity_type,entity_id,metadata) VALUES(auth.uid(),CASE p_intent WHEN 'publish' THEN 'publish_post' WHEN 'schedule' THEN 'schedule_post' ELSE 'save_post' END,'blog_post',saved_id::text,jsonb_build_object('slug',new_row.slug,'calculator_count',cardinality(p_calculator_ids)));
 RETURN saved_id;
END; $$;
REVOKE ALL ON FUNCTION public.cms_save_post_atomic(uuid,timestamptz,jsonb,text[],text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.cms_save_post_atomic(uuid,timestamptz,jsonb,text[],text) TO authenticated;
COMMIT;
