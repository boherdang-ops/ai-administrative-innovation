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



-- sequence settings / ownership (no current value): {"name": "diagnosis_cms_revisions_id_seq", "type": "bigint", "schema": "public", "seqmax": 9223372036854776000, "seqmin": 1, "owned_by": [{"dependency": "i", "relation_oid": "21405", "column_number": 1}], "seqcache": 1, "seqcycle": false, "seqstart": 1, "seqincrement": 1}


-- "public"."diagnosis_cms_drafts"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=rw/postgres"], "oid": "21394", "kind": "r", "name": "diagnosis_cms_drafts", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."diagnosis_cms_drafts" (
  "id" text NOT NULL,
  "content" jsonb NOT NULL,
  "version" bigint DEFAULT 1 NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."diagnosis_cms_drafts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."diagnosis_cms_drafts" NO FORCE ROW LEVEL SECURITY;


-- "public"."diagnosis_cms_published"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "anon=r/postgres", "authenticated=rw/postgres"], "oid": "21384", "kind": "r", "name": "diagnosis_cms_published", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."diagnosis_cms_published" (
  "id" text NOT NULL,
  "content" jsonb NOT NULL,
  "version" bigint DEFAULT 1 NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."diagnosis_cms_published" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."diagnosis_cms_published" NO FORCE ROW LEVEL SECURITY;


-- "public"."diagnosis_cms_revisions"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=ar/postgres"], "oid": "21405", "kind": "r", "name": "diagnosis_cms_revisions", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."diagnosis_cms_revisions" (
  "id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  "content" jsonb NOT NULL,
  "kind" text NOT NULL,
  "version" bigint NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "created_by" uuid DEFAULT auth.uid()
);

ALTER TABLE "public"."diagnosis_cms_revisions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."diagnosis_cms_revisions" NO FORCE ROW LEVEL SECURITY;


-- "public"."diagnosis_cms_revisions_id_seq"

-- relation metadata: {"acl": ["postgres=rwU/postgres", "service_role=rwU/postgres", "authenticated=U/postgres"], "oid": "21404", "kind": "S", "name": "diagnosis_cms_revisions_id_seq", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": false, "partition_key": null, "partition_bound": null, "replica_identity": "n"}

ALTER TABLE ONLY "public"."diagnosis_cms_drafts" ADD CONSTRAINT "diagnosis_cms_drafts_id_check" CHECK (id = 'main'::text);

ALTER TABLE ONLY "public"."diagnosis_cms_drafts" ADD CONSTRAINT "diagnosis_cms_drafts_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."diagnosis_cms_published" ADD CONSTRAINT "diagnosis_cms_published_id_check" CHECK (id = 'main'::text);

ALTER TABLE ONLY "public"."diagnosis_cms_published" ADD CONSTRAINT "diagnosis_cms_published_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."diagnosis_cms_revisions" ADD CONSTRAINT "diagnosis_cms_revisions_kind_check" CHECK (kind = ANY (ARRAY['draft'::text, 'publish'::text]));

ALTER TABLE ONLY "public"."diagnosis_cms_revisions" ADD CONSTRAINT "diagnosis_cms_revisions_pkey" PRIMARY KEY (id);

-- Constraint-backed index: CREATE UNIQUE INDEX diagnosis_cms_drafts_pkey ON public.diagnosis_cms_drafts USING btree (id)

-- Constraint-backed index: CREATE UNIQUE INDEX diagnosis_cms_published_pkey ON public.diagnosis_cms_published USING btree (id)

-- Constraint-backed index: CREATE UNIQUE INDEX diagnosis_cms_revisions_pkey ON public.diagnosis_cms_revisions USING btree (id)


CREATE OR REPLACE FUNCTION public.diagnosis_cms_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare a jsonb; b jsonb; i integer;
begin
 if not public.course_catalog_is_admin() then raise exception '관리자 권한이 필요합니다' using errcode='42501'; end if;
 if new.id<>old.id or new.version<>old.version+1 then raise exception '콘텐츠 버전 충돌: 새로 불러온 뒤 저장하세요'; end if;
 if new.content->>'schemaVersion'<>'1' or pg_column_size(new.content)>1500000
 or jsonb_typeof(new.content->'site')<>'object' or jsonb_typeof(new.content->'copy')<>'object'
 or jsonb_typeof(new.content->'domains')<>'object' or jsonb_typeof(new.content->'advice')<>'object'
 then raise exception '콘텐츠 형식 오류'; end if;
 a=(old.content#>'{definition,personal}')||(old.content#>'{definition,organization}');
 b=(new.content#>'{definition,personal}')||(new.content#>'{definition,organization}');
 if jsonb_array_length(old.content#>'{definition,courses}')<>jsonb_array_length(new.content#>'{definition,courses}') then raise exception '과정 구조 변경 불가'; end if;
 for i in 0..4 loop
  if old.content#>>array['definition','courses',i::text,'id'] is distinct from new.content#>>array['definition','courses',i::text,'id'] then raise exception '과정 ID 변경 불가';end if;
  a=a||(old.content#>array['definition','courses',i::text,'requirements']);
  b=b||(new.content#>array['definition','courses',i::text,'requirements']);
 end loop;
 if jsonb_array_length(a)<>47 or jsonb_array_length(b)<>47 then raise exception '문항 수 변경 불가'; end if;
 for i in 0..46 loop
  if (a->i)-array['text','version','options','purpose','criteria','hint','topic','task','doneWhen','owner','evidence','action','source','effect','unknown','operatorNote'] is distinct from (b->i)-array['text','version','options','purpose','criteria','hint','topic','task','doneWhen','owner','evidence','action','source','effect','unknown','operatorNote']
  or (select jsonb_agg(x->0 order by n) from jsonb_array_elements(a->i->'options') with ordinality t(x,n)) is distinct from (select jsonb_agg(x->0 order by n) from jsonb_array_elements(b->i->'options') with ordinality t(x,n)) then raise exception '문항 ID·응답 의미·판정 구조 변경 불가';end if;
 end loop;
 new.updated_at=now();
 insert into public.diagnosis_cms_revisions(content,kind,version) values(new.content,case when tg_table_name='diagnosis_cms_published' then 'publish' else 'draft' end,new.version);
 return new;
end $function$;

ALTER FUNCTION "public"."diagnosis_cms_guard"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.diagnosis_cms_publish(expected_version bigint, expected_published_version bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare d public.diagnosis_cms_drafts;p public.diagnosis_cms_published;
begin
 if not public.course_catalog_is_admin() then raise exception '관리자 권한이 필요합니다' using errcode='42501';end if;
 select * into d from public.diagnosis_cms_drafts where id='main' for update;
 select * into p from public.diagnosis_cms_published where id='main' for update;
 if d.version is distinct from expected_version or p.version is distinct from expected_published_version then raise exception '다른 창에서 변경되었습니다. 다시 불러오세요.' using errcode='40001';end if;
 update public.diagnosis_cms_published set content=d.content,version=version+1 where id='main' returning * into p;
 return jsonb_build_object('version',p.version,'updated_at',p.updated_at);
end $function$;

ALTER FUNCTION "public"."diagnosis_cms_publish"(expected_version bigint, expected_published_version bigint) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.diagnosis_cms_save(payload jsonb, expected_version bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare d public.diagnosis_cms_drafts;
begin
 if not public.course_catalog_is_admin() then raise exception '관리자 권한이 필요합니다' using errcode='42501'; end if;
 select * into d from public.diagnosis_cms_drafts where id='main' for update;
 if d.version is distinct from expected_version then raise exception '다른 창에서 변경되었습니다. 백업 후 다시 불러오세요.' using errcode='40001';end if;
 update public.diagnosis_cms_drafts set content=payload,version=version+1 where id='main' returning * into d;
 return jsonb_build_object('version',d.version,'updated_at',d.updated_at);
end $function$;

ALTER FUNCTION "public"."diagnosis_cms_save"(payload jsonb, expected_version bigint) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]

CREATE TRIGGER diagnosis_guard_draft BEFORE UPDATE ON diagnosis_cms_drafts FOR EACH ROW EXECUTE FUNCTION diagnosis_cms_guard();

ALTER TABLE "public"."diagnosis_cms_drafts" ENABLE TRIGGER "diagnosis_guard_draft";

CREATE TRIGGER diagnosis_guard_public BEFORE UPDATE ON diagnosis_cms_published FOR EACH ROW EXECUTE FUNCTION diagnosis_cms_guard();

ALTER TABLE "public"."diagnosis_cms_published" ENABLE TRIGGER "diagnosis_guard_public";

CREATE POLICY "diagnosis_draft_read" ON "public"."diagnosis_cms_drafts" AS PERMISSIVE FOR SELECT TO "authenticated" USING (( SELECT course_catalog_is_admin() AS course_catalog_is_admin));

CREATE POLICY "diagnosis_draft_update" ON "public"."diagnosis_cms_drafts" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (( SELECT course_catalog_is_admin() AS course_catalog_is_admin)) WITH CHECK (( SELECT course_catalog_is_admin() AS course_catalog_is_admin));

CREATE POLICY "diagnosis_public_admin_update" ON "public"."diagnosis_cms_published" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (( SELECT course_catalog_is_admin() AS course_catalog_is_admin)) WITH CHECK (( SELECT course_catalog_is_admin() AS course_catalog_is_admin));

CREATE POLICY "diagnosis_public_read" ON "public"."diagnosis_cms_published" AS PERMISSIVE FOR SELECT TO "anon", "authenticated" USING ((id = 'main'::text));

CREATE POLICY "diagnosis_revision_insert" ON "public"."diagnosis_cms_revisions" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((( SELECT course_catalog_is_admin() AS course_catalog_is_admin) AND (created_by = auth.uid())));

CREATE POLICY "diagnosis_revision_read" ON "public"."diagnosis_cms_revisions" AS PERMISSIVE FOR SELECT TO "authenticated" USING (( SELECT course_catalog_is_admin() AS course_catalog_is_admin));

GRANT SELECT, UPDATE ON TABLE "public"."diagnosis_cms_drafts" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."diagnosis_cms_drafts" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."diagnosis_cms_drafts" TO "service_role";

GRANT SELECT ON TABLE "public"."diagnosis_cms_published" TO "anon";

GRANT SELECT, UPDATE ON TABLE "public"."diagnosis_cms_published" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."diagnosis_cms_published" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."diagnosis_cms_published" TO "service_role";

GRANT INSERT, SELECT ON TABLE "public"."diagnosis_cms_revisions" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."diagnosis_cms_revisions" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."diagnosis_cms_revisions" TO "service_role";

GRANT USAGE ON SEQUENCE "public"."diagnosis_cms_revisions_id_seq" TO "authenticated";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."diagnosis_cms_revisions_id_seq" TO "postgres";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."diagnosis_cms_revisions_id_seq" TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_guard"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_guard"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_guard"() TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_publish"(expected_version bigint, expected_published_version bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_publish"(expected_version bigint, expected_published_version bigint) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_publish"(expected_version bigint, expected_published_version bigint) TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_save"(payload jsonb, expected_version bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_save"(payload jsonb, expected_version bigint) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."diagnosis_cms_save"(payload jsonb, expected_version bigint) TO "service_role";
