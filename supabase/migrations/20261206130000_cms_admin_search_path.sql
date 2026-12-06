-- Preserve behavior and existing execute grants; eliminate mutable schema lookup.
BEGIN;
ALTER FUNCTION public.is_cms_admin() SET search_path = '';
COMMIT;
