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



-- sequence settings / ownership (no current value): {"name": "course_catalog_revisions_id_seq", "type": "bigint", "schema": "public", "seqmax": 9223372036854776000, "seqmin": 1, "owned_by": [{"dependency": "i", "relation_oid": "18117", "column_number": 1}], "seqcache": 1, "seqcycle": false, "seqstart": 1, "seqincrement": 1}


-- "public"."course_catalog_drafts"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "anon=rDxtm/postgres", "authenticated=rDxtm/postgres", "service_role=arwdDxtm/postgres"], "oid": "18094", "kind": "r", "name": "course_catalog_drafts", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."course_catalog_drafts" (
  "id" text NOT NULL,
  "content" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "version" bigint DEFAULT 0 NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."course_catalog_drafts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."course_catalog_drafts" NO FORCE ROW LEVEL SECURITY;


-- "public"."course_catalog_published"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "anon=rDxtm/postgres", "authenticated=rDxtm/postgres", "service_role=arwdDxtm/postgres"], "oid": "18105", "kind": "r", "name": "course_catalog_published", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."course_catalog_published" (
  "id" text NOT NULL,
  "content" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "version" bigint DEFAULT 0 NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."course_catalog_published" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."course_catalog_published" NO FORCE ROW LEVEL SECURITY;


-- "public"."course_catalog_revisions"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "anon=rDxtm/postgres", "authenticated=rDxtm/postgres", "service_role=arwdDxtm/postgres"], "oid": "18117", "kind": "r", "name": "course_catalog_revisions", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."course_catalog_revisions" (
  "id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  "content" jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."course_catalog_revisions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."course_catalog_revisions" NO FORCE ROW LEVEL SECURITY;


-- "public"."course_catalog_revisions_id_seq"

-- relation metadata: {"acl": ["postgres=rwU/postgres", "anon=rwU/postgres", "authenticated=rwU/postgres", "service_role=rwU/postgres"], "oid": "18116", "kind": "S", "name": "course_catalog_revisions_id_seq", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": false, "partition_key": null, "partition_bound": null, "replica_identity": "n"}

ALTER TABLE ONLY "public"."course_catalog_drafts" ADD CONSTRAINT "course_catalog_drafts_id_check" CHECK (id = 'main'::text);

ALTER TABLE ONLY "public"."course_catalog_drafts" ADD CONSTRAINT "course_catalog_drafts_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."course_catalog_published" ADD CONSTRAINT "course_catalog_published_id_check" CHECK (id = 'main'::text);

ALTER TABLE ONLY "public"."course_catalog_published" ADD CONSTRAINT "course_catalog_published_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."course_catalog_revisions" ADD CONSTRAINT "course_catalog_revisions_pkey" PRIMARY KEY (id);

-- Constraint-backed index: CREATE UNIQUE INDEX course_catalog_drafts_pkey ON public.course_catalog_drafts USING btree (id)

-- Constraint-backed index: CREATE UNIQUE INDEX course_catalog_published_pkey ON public.course_catalog_published USING btree (id)

-- Constraint-backed index: CREATE UNIQUE INDEX course_catalog_revisions_pkey ON public.course_catalog_revisions USING btree (id)


CREATE OR REPLACE FUNCTION public.course_catalog_is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$ select exists(select 1 from public.cms_admins where lower(email)=lower(coalesce(auth.jwt()->>'email',''))) $function$;

ALTER FUNCTION "public"."course_catalog_is_admin"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "anon=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.course_catalog_publish(expected_version bigint)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare draft public.course_catalog_drafts%rowtype; old_content jsonb; published_version bigint;
begin
 if not public.course_catalog_is_admin() then raise exception '관리자 권한이 필요합니다'; end if;
 select * into draft from public.course_catalog_drafts where id='main' for update;
 if draft.version is distinct from expected_version then raise exception '초안이 변경되었습니다. 다시 불러온 뒤 공개하세요.'; end if;
 if draft.content->>'schemaVersion' is distinct from '1' then raise exception '초안을 먼저 저장하세요'; end if;
 select content into old_content from public.course_catalog_published where id='main' for update;
 if old_content->>'schemaVersion'='1' then insert into public.course_catalog_revisions(content) values(old_content); end if;
 update public.course_catalog_published set content=jsonb_set(draft.content,'{courses}',coalesce((
  select jsonb_agg(jsonb_set(c.value,'{sections}',coalesce((
   select jsonb_agg(s.value order by s.ordinality)
   from jsonb_array_elements(c.value->'sections') with ordinality as s(value,ordinality)
   where s.value->'visible' is distinct from 'false'::jsonb
  ),'[]'::jsonb)) order by c.ordinality)
  from jsonb_array_elements(draft.content->'courses') with ordinality as c(value,ordinality)
  where c.value->>'visible'='true'
 ),'[]'::jsonb)),version=version+1,updated_at=now() where id='main' returning version into published_version;
 return published_version;
end
$function$;

ALTER FUNCTION "public"."course_catalog_publish"(expected_version bigint) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "anon=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.course_catalog_save(payload jsonb, expected_version bigint)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare current_version bigint;
begin
 if not public.course_catalog_is_admin() then raise exception '관리자 권한이 필요합니다'; end if;
 if payload->>'schemaVersion' is distinct from '1' or jsonb_typeof(payload->'courses') is distinct from 'array' then raise exception '과정 데이터 형식 오류'; end if;
 select version into current_version from public.course_catalog_drafts where id='main' for update;
 if current_version is distinct from expected_version then raise exception '다른 관리자가 초안을 변경했습니다. 백업 후 새로고침하여 다시 편집하세요.'; end if;
 update public.course_catalog_drafts set content=payload,version=version+1,updated_at=now() where id='main' returning version into current_version;
 return current_version;
end $function$;

ALTER FUNCTION "public"."course_catalog_save"(payload jsonb, expected_version bigint) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "anon=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]

CREATE POLICY "course_admin_drafts" ON "public"."course_catalog_drafts" AS PERMISSIVE FOR SELECT TO "authenticated" USING (course_catalog_is_admin());

CREATE POLICY "course_public_read" ON "public"."course_catalog_published" AS PERMISSIVE FOR SELECT TO "anon", "authenticated" USING ((id = 'main'::text));

CREATE POLICY "course_admin_revisions" ON "public"."course_catalog_revisions" AS PERMISSIVE FOR SELECT TO "authenticated" USING (course_catalog_is_admin());

GRANT MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE ON TABLE "public"."course_catalog_drafts" TO "anon";

GRANT MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE ON TABLE "public"."course_catalog_drafts" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."course_catalog_drafts" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."course_catalog_drafts" TO "service_role";

GRANT MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE ON TABLE "public"."course_catalog_published" TO "anon";

GRANT MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE ON TABLE "public"."course_catalog_published" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."course_catalog_published" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."course_catalog_published" TO "service_role";

GRANT MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE ON TABLE "public"."course_catalog_revisions" TO "anon";

GRANT MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE ON TABLE "public"."course_catalog_revisions" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."course_catalog_revisions" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."course_catalog_revisions" TO "service_role";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."course_catalog_revisions_id_seq" TO "anon";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."course_catalog_revisions_id_seq" TO "authenticated";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."course_catalog_revisions_id_seq" TO "postgres";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."course_catalog_revisions_id_seq" TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_is_admin"() TO "anon";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_is_admin"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_is_admin"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_is_admin"() TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_publish"(expected_version bigint) TO "anon";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_publish"(expected_version bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_publish"(expected_version bigint) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_publish"(expected_version bigint) TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_save"(payload jsonb, expected_version bigint) TO "anon";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_save"(payload jsonb, expected_version bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_save"(payload jsonb, expected_version bigint) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."course_catalog_save"(payload jsonb, expected_version bigint) TO "service_role";
