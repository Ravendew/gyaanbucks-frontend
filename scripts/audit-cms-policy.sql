-- Read-only inventory of deployed policies, grants and private bucket configuration.
BEGIN READ ONLY;
SELECT schemaname,tablename,policyname,roles,cmd,qual,with_check FROM pg_policies
WHERE (schemaname='public' AND (tablename LIKE 'blog_%' OR tablename IN ('admin_profiles','admin_audit_logs','media_assets'))) OR (schemaname='storage' AND tablename='objects') ORDER BY schemaname,tablename,policyname;
SELECT n.nspname AS schema,c.relname AS table_name,c.relrowsecurity AS rls_enabled,c.relforcerowsecurity AS force_rls FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND (c.relname LIKE 'blog_%' OR c.relname IN ('admin_profiles','admin_audit_logs','media_assets')) AND c.relkind='r' ORDER BY c.relname;
SELECT id,public,file_size_limit,allowed_mime_types FROM storage.buckets WHERE id IN ('blog-public','blog-media-private');
SELECT p.proname,pg_get_function_identity_arguments(p.oid) AS args,p.prosecdef AS security_definer,p.proconfig,has_function_privilege('anon',p.oid,'EXECUTE') AS anon_execute,has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_execute FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND (p.proname LIKE 'cms_%' OR p.proname='is_cms_admin') ORDER BY p.proname;
ROLLBACK;
