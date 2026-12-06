-- Apply in SQL Editor before installing release-readiness source. No data reset.
BEGIN;
CREATE OR REPLACE FUNCTION public.cms_update_category(p_id uuid,p_name text,p_description text) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF NOT public.is_cms_admin() THEN RAISE EXCEPTION 'Unauthorized' USING ERRCODE='42501'; END IF;
 UPDATE public.blog_categories SET name=p_name,description=p_description,updated_at=now() WHERE id=p_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Category not found'; END IF;
 INSERT INTO public.admin_audit_logs(admin_id,action,entity_type,entity_id) VALUES(auth.uid(),'update_category','blog_categories',p_id::text);
END; $$;
CREATE OR REPLACE FUNCTION public.cms_delete_empty_category(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF NOT public.is_cms_admin() THEN RAISE EXCEPTION 'Unauthorized' USING ERRCODE='42501'; END IF;
 PERFORM id FROM public.blog_categories WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Category not found'; END IF;
 IF EXISTS(SELECT 1 FROM public.blog_posts WHERE category_id=p_id OR published_category_id=p_id) OR EXISTS(SELECT 1 FROM public.blog_revisions WHERE snapshot->>'category_id'=p_id::text OR snapshot->>'published_category_id'=p_id::text) THEN RAISE EXCEPTION 'Category is referenced by an article or revision'; END IF;
 DELETE FROM public.blog_categories WHERE id=p_id;
 INSERT INTO public.admin_audit_logs(admin_id,action,entity_type,entity_id) VALUES(auth.uid(),'delete_category','blog_categories',p_id::text);
END; $$;
REVOKE ALL ON FUNCTION public.cms_update_category(uuid,text,text) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.cms_delete_empty_category(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.cms_update_category(uuid,text,text),public.cms_delete_empty_category(uuid) TO authenticated;
COMMIT;
