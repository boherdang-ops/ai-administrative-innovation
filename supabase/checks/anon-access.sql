-- Metadata-only access review. Never selects business rows or invokes app RPCs.
-- Run as the authorized administrator. This is not a migration or repair script.
-- A grant is not proof of row visibility: inspect applicable RLS expressions too.
-- Data API schema exposure and HTTP behavior are not established by catalogs alone.
BEGIN TRANSACTION READ ONLY;
WITH relations AS (
 SELECT c.*,n.nspname FROM pg_catalog.pg_class c
 JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
 WHERE n.nspname IN ('public','practice_internal','practice_private')
 AND c.relkind IN ('r','p','v','m')
), routines AS (
 SELECT p.*,n.nspname FROM pg_catalog.pg_proc p
 JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
 WHERE n.nspname IN ('public','practice_internal','practice_private')
 AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_depend d
   WHERE d.classid='pg_proc'::regclass AND d.objid=p.oid AND d.deptype='e')
)
SELECT jsonb_build_object(
 'checked_at',current_timestamp,
 'scope','catalogs only; no business rows; no application routines executed',
 'roles',(SELECT jsonb_agg(jsonb_build_object('name',rolname,'superuser',rolsuper,'bypass_rls',rolbypassrls))
   FROM pg_catalog.pg_roles WHERE rolname IN ('anon','authenticated')),
 'tables',(SELECT jsonb_agg(jsonb_build_object(
   'schema',r.nspname,'name',r.relname,'kind',r.relkind,
   'rls_enabled',r.relrowsecurity,'rls_forced',r.relforcerowsecurity,
   'anon_schema_usage',has_schema_privilege('anon',r.relnamespace,'USAGE'),
   'anon_select',has_table_privilege('anon',r.oid,'SELECT'),
   'anon_select_columns',(SELECT coalesce(jsonb_agg(a.attname ORDER BY a.attnum),'[]'::jsonb)
     FROM pg_catalog.pg_attribute a WHERE a.attrelid=r.oid AND a.attnum>0 AND NOT a.attisdropped
     AND has_column_privilege('anon',r.oid,a.attnum,'SELECT')),
   'anon_insert',has_table_privilege('anon',r.oid,'INSERT'),
   'anon_update',has_table_privilege('anon',r.oid,'UPDATE'),
   'anon_delete',has_table_privilege('anon',r.oid,'DELETE'),
   'anon_truncate',has_table_privilege('anon',r.oid,'TRUNCATE'),
   'anon_select_policies',(SELECT coalesce(jsonb_agg(jsonb_build_object(
     'name',p.polname,'permissive',p.polpermissive,
     'using',pg_get_expr(p.polqual,p.polrelid),'with_check',pg_get_expr(p.polwithcheck,p.polrelid))),'[]'::jsonb)
     FROM pg_catalog.pg_policy p WHERE p.polrelid=r.oid AND p.polcmd IN ('r','*')
     AND EXISTS(SELECT 1 FROM unnest(p.polroles) role_oid WHERE CASE WHEN role_oid=0 THEN true
       ELSE pg_has_role('anon',role_oid,'USAGE') END)),
   'anon_write_policies',(SELECT coalesce(jsonb_agg(jsonb_build_object(
     'name',p.polname,'command',p.polcmd,'permissive',p.polpermissive,
     'using',pg_get_expr(p.polqual,p.polrelid),'with_check',pg_get_expr(p.polwithcheck,p.polrelid))),'[]'::jsonb)
     FROM pg_catalog.pg_policy p WHERE p.polrelid=r.oid AND p.polcmd IN ('a','w','d','*')
     AND EXISTS(SELECT 1 FROM unnest(p.polroles) role_oid WHERE CASE WHEN role_oid=0 THEN true
       ELSE pg_has_role('anon',role_oid,'USAGE') END))
 ) ORDER BY r.nspname,r.relname) FROM relations r),
 'functions',(SELECT jsonb_agg(jsonb_build_object(
   'schema',p.nspname,'name',p.proname,'arguments',pg_get_function_identity_arguments(p.oid),
   'result',pg_get_function_result(p.oid),'security_definer',p.prosecdef,'volatility',p.provolatile,
   'anon_schema_usage',has_schema_privilege('anon',p.pronamespace,'USAGE'),
   'anon_execute',has_function_privilege('anon',p.oid,'EXECUTE'),
   'authenticated_execute',has_function_privilege('authenticated',p.oid,'EXECUTE'),
   'service_role_execute',has_function_privilege('service_role',p.oid,'EXECUTE')
 ) ORDER BY p.nspname,p.proname,p.oid) FROM routines p),
 'policies',(SELECT jsonb_agg(to_jsonb(p) ORDER BY schemaname,tablename,policyname)
   FROM pg_catalog.pg_policies p WHERE schemaname IN ('public','practice_internal','practice_private','storage')),
 'default_privileges',(SELECT jsonb_agg(jsonb_build_object(
   'owner',pg_get_userbyid(d.defaclrole),'schema',n.nspname,'object_type',d.defaclobjtype,'acl',d.defaclacl))
   FROM pg_catalog.pg_default_acl d LEFT JOIN pg_catalog.pg_namespace n ON n.oid=d.defaclnamespace
   WHERE n.nspname IN ('public','practice_internal','practice_private','storage') OR d.defaclnamespace=0),
 'column_acl',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'schema',r.nspname,'table',r.relname,'column',a.attname,'acl',a.attacl)),'[]'::jsonb)
   FROM relations r JOIN pg_catalog.pg_attribute a ON a.attrelid=r.oid
   WHERE a.attnum>0 AND NOT a.attisdropped AND a.attacl IS NOT NULL)
) AS access_review;
ROLLBACK;
