-- CURRENT STATE RECORD ONLY. DO NOT RUN ON THE OPERATING DATABASE.

-- Not a migration, pg_dump, seed, or standalone restoration script.

-- Source: approved read-only catalog capture, PostgreSQL 17.6.

-- Captured: 2026-12-10T20:51:00.098816+00:00; ACL expansion: 2026-12-10 20:52:36.601119+00.

-- File numbering does NOT establish an executable dependency order.

-- Dependencies: Supabase-managed auth.users/auth.uid/auth.jwt, existing roles and extensions.

-- Cross-service dependencies: 00_shared cms_admins; 10_courses course_catalog_is_admin;

-- 40_practice references its public tables/private helpers and net.http_post.

-- Grant statements below inventory current positive privileges, not a replay/reset procedure.

-- Raw ACLs preserve null/default distinctions; no records or sequence current values are included.




-- "public"."operations_items"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=arw/postgres"], "oid": "21444", "kind": "r", "name": "operations_items", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."operations_items" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "owner_id" uuid DEFAULT auth.uid() NOT NULL,
  "kind" text NOT NULL,
  "title" text NOT NULL,
  "scope" text DEFAULT 'corporate'::text NOT NULL,
  "status" text DEFAULT 'draft'::text NOT NULL,
  "data" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "version" integer DEFAULT 1 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."operations_items" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."operations_items" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_data_check" CHECK (jsonb_typeof(data) = 'object'::text AND octet_length(data::text) <= 100000);

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_kind_check" CHECK (kind = ANY (ARRAY['task'::text, 'course'::text, 'asset'::text, 'change'::text]));

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_owner_id_fkey" FOREIGN KEY (owner_id) REFERENCES auth.users(id);

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_scope_check" CHECK (scope = ANY (ARRAY['corporate'::text, 'personal'::text]));

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_status_check" CHECK (status = ANY (ARRAY['draft'::text, 'working'::text, 'review'::text, 'ready'::text, 'done'::text, 'blocked'::text, 'archived'::text]));

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_title_check" CHECK (length(TRIM(BOTH FROM title)) >= 1 AND length(TRIM(BOTH FROM title)) <= 200);

ALTER TABLE ONLY "public"."operations_items" ADD CONSTRAINT "operations_items_version_check" CHECK (version > 0);

CREATE INDEX operations_items_owner_updated ON public.operations_items USING btree (owner_id, updated_at DESC);

-- Constraint-backed index: CREATE UNIQUE INDEX operations_items_pkey ON public.operations_items USING btree (id)


CREATE OR REPLACE FUNCTION public.operations_version_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if TG_OP='UPDATE' then
  if new.owner_id<>old.owner_id or new.id<>old.id or new.version<>old.version+1 then
   raise exception 'Invalid owner or revision';
  end if;
  new.created_at:=old.created_at;
 else
  new.version:=1;
  new.created_at:=now();
 end if;
 new.updated_at:=now();
 return new;
end; $function$;

ALTER FUNCTION "public"."operations_version_guard"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "service_role=X/postgres"]

CREATE TRIGGER operations_version_guard BEFORE INSERT OR UPDATE ON operations_items FOR EACH ROW EXECUTE FUNCTION operations_version_guard();

ALTER TABLE "public"."operations_items" ENABLE TRIGGER "operations_version_guard";

CREATE POLICY "operations_insert" ON "public"."operations_items" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((owner_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM cms_admins
  WHERE (lower(cms_admins.email) = lower(( SELECT (auth.jwt() ->> 'email'::text))))))));

CREATE POLICY "operations_read" ON "public"."operations_items" AS PERMISSIVE FOR SELECT TO "authenticated" USING (((owner_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM cms_admins
  WHERE (lower(cms_admins.email) = lower(( SELECT (auth.jwt() ->> 'email'::text))))))));

CREATE POLICY "operations_update" ON "public"."operations_items" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (((owner_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM cms_admins
  WHERE (lower(cms_admins.email) = lower(( SELECT (auth.jwt() ->> 'email'::text)))))))) WITH CHECK (((owner_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM cms_admins
  WHERE (lower(cms_admins.email) = lower(( SELECT (auth.jwt() ->> 'email'::text))))))));

GRANT INSERT, SELECT, UPDATE ON TABLE "public"."operations_items" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."operations_items" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."operations_items" TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."operations_version_guard"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."operations_version_guard"() TO "service_role";
