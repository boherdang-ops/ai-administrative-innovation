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



CREATE SCHEMA IF NOT EXISTS "practice_internal" AUTHORIZATION "postgres";

-- schema raw ACL: ["postgres=UC/postgres", "authenticated=U/postgres", "service_role=U/postgres"]

CREATE SCHEMA IF NOT EXISTS "practice_private" AUTHORIZATION "postgres";

-- schema raw ACL: ["postgres=UC/postgres", "anon=U/postgres", "authenticated=U/postgres"]


-- "practice_internal"."mail_config"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=r/postgres"], "oid": "19224", "kind": "r", "name": "mail_config", "owner": "postgres", "schema": "practice_internal", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "practice_internal"."mail_config" (
  "singleton" boolean DEFAULT true NOT NULL,
  "recipient" text NOT NULL,
  "dispatch_secret" text NOT NULL
);

ALTER TABLE "practice_internal"."mail_config" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "practice_internal"."mail_config" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_cases"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=arw/postgres"], "oid": "21278", "kind": "r", "name": "practice_cases", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_cases" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "submission_id" uuid NOT NULL,
  "title" text NOT NULL,
  "situation" text NOT NULL,
  "method" text NOT NULL,
  "result" text NOT NULL,
  "caution" text NOT NULL,
  "learning_path" text DEFAULT ''::text NOT NULL,
  "education_note" text DEFAULT ''::text NOT NULL,
  "published" boolean DEFAULT false NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."practice_cases" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_cases" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_cms_draft"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=r/postgres"], "oid": "21487", "kind": "r", "name": "practice_cms_draft", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_cms_draft" (
  "id" integer NOT NULL,
  "payload" jsonb NOT NULL,
  "version" bigint NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_by" uuid
);

ALTER TABLE "public"."practice_cms_draft" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_cms_draft" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_cms_history"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=r/postgres"], "oid": "21502", "kind": "r", "name": "practice_cms_history", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_cms_history" (
  "version" bigint NOT NULL,
  "payload" jsonb NOT NULL,
  "action" text NOT NULL,
  "note" text DEFAULT ''::text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "created_by" uuid
);

ALTER TABLE "public"."practice_cms_history" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_cms_history" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_cms_public"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=r/postgres"], "oid": "21477", "kind": "r", "name": "practice_cms_public", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_cms_public" (
  "id" integer NOT NULL,
  "payload" jsonb NOT NULL,
  "version" bigint NOT NULL,
  "published_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."practice_cms_public" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_cms_public" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_documents"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=arw/postgres"], "oid": "19140", "kind": "r", "name": "practice_documents", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_documents" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL,
  "title" text NOT NULL,
  "kind" text NOT NULL,
  "payload" jsonb NOT NULL,
  "version" integer DEFAULT 1 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "project_id" uuid
);

ALTER TABLE "public"."practice_documents" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_documents" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_educators"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=r/postgres"], "oid": "19130", "kind": "r", "name": "practice_educators", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_educators" (
  "user_id" uuid NOT NULL
);

ALTER TABLE "public"."practice_educators" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_educators" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_feedback"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=r/postgres"], "oid": "21313", "kind": "r", "name": "practice_feedback", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_feedback" (
  "submission_id" uuid NOT NULL,
  "outcome" text NOT NULL,
  "note" text DEFAULT ''::text NOT NULL,
  "answer_updated_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."practice_feedback" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_feedback" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_mail_jobs"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=r/postgres"], "oid": "19233", "kind": "r", "name": "practice_mail_jobs", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_mail_jobs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "submission_id" uuid NOT NULL,
  "category" text NOT NULL,
  "status" text DEFAULT 'pending'::text NOT NULL,
  "attempts" integer DEFAULT 0 NOT NULL,
  "next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
  "claimed_at" timestamp with time zone,
  "sent_at" timestamp with time zone,
  "provider_id" text,
  "last_error" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."practice_mail_jobs" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_mail_jobs" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_members"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=ar/postgres"], "oid": "19120", "kind": "r", "name": "practice_members", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_members" (
  "user_id" uuid NOT NULL
);

ALTER TABLE "public"."practice_members" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_members" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_projects"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=arw/postgres"], "oid": "19371", "kind": "r", "name": "practice_projects", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_projects" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL,
  "title" text NOT NULL,
  "payload" jsonb NOT NULL,
  "version" integer DEFAULT 1 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."practice_projects" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_projects" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_replies"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=arw/postgres"], "oid": "19187", "kind": "r", "name": "practice_replies", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_replies" (
  "submission_id" uuid NOT NULL,
  "status" text NOT NULL,
  "answer" text DEFAULT ''::text NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."practice_replies" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_replies" NO FORCE ROW LEVEL SECURITY;


-- "public"."practice_submissions"

-- relation metadata: {"acl": ["postgres=arwdDxtm/postgres", "service_role=arwdDxtm/postgres", "authenticated=ar/postgres"], "oid": "19161", "kind": "r", "name": "practice_submissions", "owner": "postgres", "schema": "public", "options": null, "rls_forced": false, "persistence": "p", "rls_enabled": true, "partition_key": null, "partition_bound": null, "replica_identity": "d"}

CREATE TABLE "public"."practice_submissions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL,
  "category" text NOT NULL,
  "title" text NOT NULL,
  "document_id" uuid,
  "payload" jsonb NOT NULL,
  "consent" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "public"."practice_submissions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."practice_submissions" NO FORCE ROW LEVEL SECURITY;

-- column ACL: {"acl": ["authenticated=aw/postgres"], "name": "submission_id", "type": "uuid", "schema": "public", "comment": null, "identity": "", "not_null": true, "position": 1, "relation": "practice_feedback", "generated": "", "default_expression": null}

-- column ACL: {"acl": ["authenticated=aw/postgres"], "name": "outcome", "type": "text", "schema": "public", "comment": null, "identity": "", "not_null": true, "position": 2, "relation": "practice_feedback", "generated": "", "default_expression": null}

-- column ACL: {"acl": ["authenticated=aw/postgres"], "name": "note", "type": "text", "schema": "public", "comment": null, "identity": "", "not_null": true, "position": 3, "relation": "practice_feedback", "generated": "", "default_expression": "''::text"}

-- column ACL: {"acl": ["authenticated=aw/postgres"], "name": "answer_updated_at", "type": "timestamp with time zone", "schema": "public", "comment": null, "identity": "", "not_null": true, "position": 4, "relation": "practice_feedback", "generated": "", "default_expression": null}

-- column ACL: {"acl": ["authenticated=w/postgres"], "name": "consent", "type": "boolean", "schema": "public", "comment": null, "identity": "", "not_null": true, "position": 7, "relation": "practice_submissions", "generated": "", "default_expression": "false"}

ALTER TABLE ONLY "practice_internal"."mail_config" ADD CONSTRAINT "mail_config_pkey" PRIMARY KEY (singleton);

ALTER TABLE ONLY "practice_internal"."mail_config" ADD CONSTRAINT "mail_config_singleton_check" CHECK (singleton);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_caution_check" CHECK (length(TRIM(BOTH FROM caution)) >= 1 AND length(TRIM(BOTH FROM caution)) <= 2000);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_education_note_check" CHECK (length(education_note) <= 3000);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_learning_path_check" CHECK (learning_path = ANY (ARRAY[''::text, 'report'::text, 'research'::text, 'excel'::text]));

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_method_check" CHECK (length(TRIM(BOTH FROM method)) >= 1 AND length(TRIM(BOTH FROM method)) <= 3000);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_result_check" CHECK (length(TRIM(BOTH FROM result)) >= 1 AND length(TRIM(BOTH FROM result)) <= 2000);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_situation_check" CHECK (length(TRIM(BOTH FROM situation)) >= 1 AND length(TRIM(BOTH FROM situation)) <= 2000);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_submission_id_fkey" FOREIGN KEY (submission_id) REFERENCES practice_submissions(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_submission_id_key" UNIQUE (submission_id);

ALTER TABLE ONLY "public"."practice_cases" ADD CONSTRAINT "practice_cases_title_check" CHECK (length(TRIM(BOTH FROM title)) >= 1 AND length(TRIM(BOTH FROM title)) <= 180);

ALTER TABLE ONLY "public"."practice_cms_draft" ADD CONSTRAINT "practice_cms_draft_id_check" CHECK (id = 1);

ALTER TABLE ONLY "public"."practice_cms_draft" ADD CONSTRAINT "practice_cms_draft_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."practice_cms_draft" ADD CONSTRAINT "practice_cms_draft_updated_by_fkey" FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY "public"."practice_cms_draft" ADD CONSTRAINT "practice_cms_draft_version_check" CHECK (version >= 0);

ALTER TABLE ONLY "public"."practice_cms_history" ADD CONSTRAINT "practice_cms_history_action_check" CHECK (action = ANY (ARRAY['initial'::text, 'draft'::text, 'publish'::text]));

ALTER TABLE ONLY "public"."practice_cms_history" ADD CONSTRAINT "practice_cms_history_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY "public"."practice_cms_history" ADD CONSTRAINT "practice_cms_history_note_check" CHECK (length(note) <= 500);

ALTER TABLE ONLY "public"."practice_cms_history" ADD CONSTRAINT "practice_cms_history_pkey" PRIMARY KEY (version);

ALTER TABLE ONLY "public"."practice_cms_public" ADD CONSTRAINT "practice_cms_public_id_check" CHECK (id = 1);

ALTER TABLE ONLY "public"."practice_cms_public" ADD CONSTRAINT "practice_cms_public_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."practice_cms_public" ADD CONSTRAINT "practice_cms_public_version_check" CHECK (version >= 0);

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_document_project_owner" FOREIGN KEY (project_id, owner) REFERENCES practice_projects(id, owner);

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_document_project_payload" CHECK (COALESCE(NULLIF(payload ->> 'projectId'::text, ''::text), ''::text) = COALESCE(project_id::text, ''::text));

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_documents_kind_check" CHECK (kind = ANY (ARRAY['report'::text, 'press'::text, 'plan'::text, 'meeting'::text, 'notice'::text, 'result'::text, 'handover'::text, 'compare'::text, 'reply'::text]));

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_documents_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_documents_payload_check" CHECK (jsonb_typeof(payload) = 'object'::text AND octet_length(payload::text) <= 500000);

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_documents_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_documents_title_check" CHECK (length(title) <= 180);

ALTER TABLE ONLY "public"."practice_documents" ADD CONSTRAINT "practice_documents_version_check" CHECK (version > 0);

ALTER TABLE ONLY "public"."practice_educators" ADD CONSTRAINT "practice_educators_pkey" PRIMARY KEY (user_id);

ALTER TABLE ONLY "public"."practice_educators" ADD CONSTRAINT "practice_educators_user_id_fkey" FOREIGN KEY (user_id) REFERENCES practice_members(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_feedback" ADD CONSTRAINT "practice_feedback_check" CHECK (length(note) <= 2000 AND (outcome <> 'needs_help'::text OR length(TRIM(BOTH FROM note)) > 0));

ALTER TABLE ONLY "public"."practice_feedback" ADD CONSTRAINT "practice_feedback_outcome_check" CHECK (outcome = ANY (ARRAY['resolved'::text, 'needs_help'::text]));

ALTER TABLE ONLY "public"."practice_feedback" ADD CONSTRAINT "practice_feedback_pkey" PRIMARY KEY (submission_id);

ALTER TABLE ONLY "public"."practice_feedback" ADD CONSTRAINT "practice_feedback_submission_id_fkey" FOREIGN KEY (submission_id) REFERENCES practice_submissions(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_mail_jobs" ADD CONSTRAINT "practice_mail_jobs_category_check" CHECK (category = ANY (ARRAY['request'::text, 'experience'::text]));

ALTER TABLE ONLY "public"."practice_mail_jobs" ADD CONSTRAINT "practice_mail_jobs_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."practice_mail_jobs" ADD CONSTRAINT "practice_mail_jobs_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'processing'::text, 'sent'::text, 'failed'::text]));

ALTER TABLE ONLY "public"."practice_mail_jobs" ADD CONSTRAINT "practice_mail_jobs_submission_id_fkey" FOREIGN KEY (submission_id) REFERENCES practice_submissions(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_mail_jobs" ADD CONSTRAINT "practice_mail_jobs_submission_id_key" UNIQUE (submission_id);

ALTER TABLE ONLY "public"."practice_members" ADD CONSTRAINT "practice_members_pkey" PRIMARY KEY (user_id);

ALTER TABLE ONLY "public"."practice_members" ADD CONSTRAINT "practice_members_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_projects" ADD CONSTRAINT "practice_projects_id_owner_key" UNIQUE (id, owner);

ALTER TABLE ONLY "public"."practice_projects" ADD CONSTRAINT "practice_projects_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_projects" ADD CONSTRAINT "practice_projects_payload_check" CHECK (jsonb_typeof(payload) = 'object'::text AND octet_length(payload::text) <= 250000);

ALTER TABLE ONLY "public"."practice_projects" ADD CONSTRAINT "practice_projects_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."practice_projects" ADD CONSTRAINT "practice_projects_title_check" CHECK (length(title) >= 1 AND length(title) <= 180);

ALTER TABLE ONLY "public"."practice_projects" ADD CONSTRAINT "practice_projects_version_check" CHECK (version > 0);

ALTER TABLE ONLY "public"."practice_replies" ADD CONSTRAINT "practice_replies_answer_check" CHECK (length(answer) <= 10000);

ALTER TABLE ONLY "public"."practice_replies" ADD CONSTRAINT "practice_replies_pkey" PRIMARY KEY (submission_id);

ALTER TABLE ONLY "public"."practice_replies" ADD CONSTRAINT "practice_replies_status_check" CHECK (status = ANY (ARRAY['received'::text, 'reviewing'::text, 'answered'::text, 'resolved'::text, 'reflected'::text]));

ALTER TABLE ONLY "public"."practice_replies" ADD CONSTRAINT "practice_replies_submission_id_fkey" FOREIGN KEY (submission_id) REFERENCES practice_submissions(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_submissions" ADD CONSTRAINT "practice_submissions_category_check" CHECK (category = ANY (ARRAY['request'::text, 'experience'::text]));

ALTER TABLE ONLY "public"."practice_submissions" ADD CONSTRAINT "practice_submissions_check" CHECK (jsonb_typeof(payload) = 'object'::text AND octet_length(payload::text) <= 50000 AND jsonb_typeof(payload -> 'goal'::text) = 'string'::text AND length(COALESCE(payload ->> 'goal'::text, ''::text)) >= 1 AND length(COALESCE(payload ->> 'goal'::text, ''::text)) <= 5000 AND (NOT payload ? 'method'::text OR jsonb_typeof(payload -> 'method'::text) = 'string'::text AND length(payload ->> 'method'::text) <= 5000) AND (category = 'request'::text AND length(COALESCE(payload ->> 'blocker'::text, ''::text)) >= 1 AND length(COALESCE(payload ->> 'blocker'::text, ''::text)) <= 5000 OR category = 'experience'::text AND length(COALESCE(payload ->> 'result'::text, ''::text)) >= 1 AND length(COALESCE(payload ->> 'result'::text, ''::text)) <= 5000));

ALTER TABLE ONLY "public"."practice_submissions" ADD CONSTRAINT "practice_submissions_document_id_fkey" FOREIGN KEY (document_id) REFERENCES practice_documents(id) ON DELETE SET NULL;

ALTER TABLE ONLY "public"."practice_submissions" ADD CONSTRAINT "practice_submissions_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY "public"."practice_submissions" ADD CONSTRAINT "practice_submissions_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "public"."practice_submissions" ADD CONSTRAINT "practice_submissions_title_check" CHECK (length(title) <= 180);

-- Constraint-backed index: CREATE UNIQUE INDEX mail_config_pkey ON practice_internal.mail_config USING btree (singleton)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_cases_pkey ON public.practice_cases USING btree (id)

CREATE INDEX practice_cases_published_updated ON public.practice_cases USING btree (updated_at DESC, id) WHERE published;

-- Constraint-backed index: CREATE UNIQUE INDEX practice_cases_submission_id_key ON public.practice_cases USING btree (submission_id)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_cms_draft_pkey ON public.practice_cms_draft USING btree (id)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_cms_history_pkey ON public.practice_cms_history USING btree (version)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_cms_public_pkey ON public.practice_cms_public USING btree (id)

CREATE INDEX practice_documents_owner_updated ON public.practice_documents USING btree (owner, updated_at DESC);

-- Constraint-backed index: CREATE UNIQUE INDEX practice_documents_pkey ON public.practice_documents USING btree (id)

CREATE INDEX practice_documents_project ON public.practice_documents USING btree (project_id);

-- Constraint-backed index: CREATE UNIQUE INDEX practice_educators_pkey ON public.practice_educators USING btree (user_id)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_feedback_pkey ON public.practice_feedback USING btree (submission_id)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_mail_jobs_pkey ON public.practice_mail_jobs USING btree (id)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_mail_jobs_submission_id_key ON public.practice_mail_jobs USING btree (submission_id)

CREATE INDEX practice_mail_ready ON public.practice_mail_jobs USING btree (next_attempt_at) WHERE (status = ANY (ARRAY['pending'::text, 'processing'::text]));

-- Constraint-backed index: CREATE UNIQUE INDEX practice_members_pkey ON public.practice_members USING btree (user_id)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_projects_id_owner_key ON public.practice_projects USING btree (id, owner)

CREATE INDEX practice_projects_owner_updated ON public.practice_projects USING btree (owner, updated_at DESC);

-- Constraint-backed index: CREATE UNIQUE INDEX practice_projects_pkey ON public.practice_projects USING btree (id)

-- Constraint-backed index: CREATE UNIQUE INDEX practice_replies_pkey ON public.practice_replies USING btree (submission_id)

CREATE INDEX practice_submissions_document ON public.practice_submissions USING btree (document_id);

CREATE INDEX practice_submissions_owner_updated ON public.practice_submissions USING btree (owner, updated_at DESC);

-- Constraint-backed index: CREATE UNIQUE INDEX practice_submissions_pkey ON public.practice_submissions USING btree (id)


CREATE OR REPLACE FUNCTION practice_internal.dispatch_mail()
 RETURNS bigint
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select net.http_post(
 url:='https://pkthcglmmsjoofocuarp.supabase.co/functions/v1/practice-mail',
 headers:=jsonb_build_object('Content-Type','application/json','x-practice-dispatch',(select dispatch_secret from practice_internal.mail_config)),
 body:='{}'::jsonb,timeout_milliseconds:=60000)
 where exists(select 1 from public.practice_mail_jobs where (status='pending' and attempts<5 and next_attempt_at<=now()) or (status='processing' and claimed_at<now()-interval '10 minutes'));
$function$;

ALTER FUNCTION "practice_internal"."dispatch_mail"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres"]


CREATE OR REPLACE FUNCTION practice_internal.email_confirmed()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select exists(select 1 from auth.users where id=(select auth.uid()) and email_confirmed_at is not null);
$function$;

ALTER FUNCTION "practice_internal"."email_confirmed"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres"]


CREATE OR REPLACE FUNCTION practice_internal.enqueue_mail()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 insert into public.practice_mail_jobs(submission_id,category) values(new.id,new.category);
 return new;
end;$function$;

ALTER FUNCTION "practice_internal"."enqueue_mail"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres"]


CREATE OR REPLACE FUNCTION practice_internal.feedback_timestamp()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin new.updated_at=clock_timestamp();return new;end $function$;

ALTER FUNCTION "practice_internal"."feedback_timestamp"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres"]


CREATE OR REPLACE FUNCTION practice_internal.feedback_touch_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 update public.practice_submissions set updated_at=new.updated_at
 where id=new.submission_id and owner=(select auth.uid()) and category='request';
 return new;
end $function$;

ALTER FUNCTION "practice_internal"."feedback_touch_request"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres"]


CREATE OR REPLACE FUNCTION practice_private.case_feed()
 RETURNS TABLE(id uuid, title text, situation text, method text, result text, caution text, learning_path text, updated_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select c.id,c.title,c.situation,c.method,c.result,c.caution,c.learning_path,c.updated_at
 from public.practice_cases c join public.practice_submissions s on s.id=c.submission_id
 where c.published and s.consent and s.category='experience'
 order by c.updated_at desc,c.id limit 100
$function$;

ALTER FUNCTION "practice_private"."case_feed"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "anon=X/postgres", "authenticated=X/postgres"]


CREATE OR REPLACE FUNCTION practice_private.cms_published()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('version',c.version,'published_at',c.published_at,'payload',jsonb_set(c.payload,'{ui}',
 coalesce((select jsonb_object_agg(x.key,x.value) from jsonb_each(c.payload->'ui') x where not(x.key like '이메일 알림 연결됨 · % · 최대 5분 간격으로 발송')),'{}'::jsonb)
 ||jsonb_build_object('이메일 알림 연결됨 · 운영자 알림 이메일 · 최대 5분 간격으로 발송','이메일 알림 연결됨 · 운영자 알림 이메일 · 최대 5분 간격으로 발송')))
 from public.practice_cms_public c where c.id=1
$function$;

ALTER FUNCTION "practice_private"."cms_published"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "anon=X/postgres", "authenticated=X/postgres"]


CREATE OR REPLACE FUNCTION practice_private.cms_save(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare current_version bigint;next_version bigint;
begin
 if auth.uid() is null or not exists(select 1 from public.practice_educators where user_id=auth.uid()) then raise exception '관리자 권한이 필요합니다.' using errcode='42501';end if;
 if p_publish is null or p_expected_version is null or p_expected_version<0 or p_note is null or length(p_note)>500 then raise exception '저장 조건을 확인하십시오.';end if;
 if jsonb_typeof(p_payload) is distinct from 'object' or octet_length(p_payload::text)>1800000 or (p_payload->>'schemaVersion') is distinct from '1' or not(p_payload ?& array['site','ui','guides','groups','modes','plans','policy','continuations','documentTypes','samples','documentGroups']) then raise exception '콘텐츠 구성과 용량을 확인하십시오.';end if;
 if jsonb_typeof(p_payload->'guides') is distinct from 'array' or jsonb_array_length(p_payload->'guides') not between 1 and 100 or jsonb_typeof(p_payload->'site') is distinct from 'object' or coalesce(p_payload#>>'{site,learningUrl}','') !~ '^https://[^[:space:]]+/$' or coalesce(p_payload#>>'{site,logoUrl}','') !~ '^(https://[^[:space:]]+)?$' then raise exception '업무 안내와 사이트 주소를 확인하십시오.';end if;
 select version into current_version from public.practice_cms_draft where id=1 for update;
 if current_version is null then raise exception 'CMS 초기 연결을 확인하십시오.';end if;
 if current_version<>p_expected_version then raise exception '다른 관리자가 변경했습니다. 현재 편집본을 백업한 뒤 최신 내용을 불러오십시오.' using errcode='40001';end if;
 next_version:=current_version+1;
 update public.practice_cms_draft set payload=p_payload,version=next_version,updated_at=now(),updated_by=auth.uid() where id=1;
 insert into public.practice_cms_history(version,payload,action,note,created_by) values(next_version,p_payload,case when p_publish then 'publish' else 'draft' end,p_note,auth.uid());
 if p_publish then update public.practice_cms_public set payload=p_payload,version=next_version,published_at=now() where id=1;end if;
 return jsonb_build_object('version',next_version,'published',p_publish);
end;$function$;

ALTER FUNCTION "practice_private"."cms_save"(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_cms_published()
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$select practice_private.cms_published()$function$;

ALTER FUNCTION "public"."practice_cms_published"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "anon=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_cms_save(p_payload jsonb, p_expected_version bigint, p_publish boolean DEFAULT false, p_note text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$select practice_private.cms_save(p_payload,p_expected_version,p_publish,p_note)$function$;

ALTER FUNCTION "public"."practice_cms_save"(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_join()
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or not practice_internal.email_confirmed() then raise exception '이메일 확인 후 이용할 수 있습니다.';end if;
 insert into public.practice_members(user_id) values(auth.uid()) on conflict do nothing;
end;$function$;

ALTER FUNCTION "public"."practice_join"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_mail_authorize(p_secret text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select exists(select 1 from practice_internal.mail_config where dispatch_secret=p_secret);
$function$;

ALTER FUNCTION "public"."practice_mail_authorize"(p_secret text) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_mail_claim(p_secret text)
 RETURNS TABLE(id uuid, category text, recipient text, attempts integer)
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if not public.practice_mail_authorize(p_secret) then raise exception 'Unauthorized';end if;
 return query
 with ready as (
 select j.id from public.practice_mail_jobs j
 where j.attempts<5 and ((j.status='pending' and j.next_attempt_at<=now()) or (j.status='processing' and j.claimed_at<now()-interval '10 minutes'))
 order by j.created_at for update skip locked limit 10
 ), claimed as (
 update public.practice_mail_jobs j set status='processing',attempts=j.attempts+1,claimed_at=now()
 from ready where j.id=ready.id returning j.id,j.category,j.attempts)
 select c.id,c.category,m.recipient,c.attempts from claimed c cross join practice_internal.mail_config m;
 update public.practice_mail_jobs j set status='failed',last_error='재시도 한도 초과'
 where j.attempts>=5 and j.status='processing' and j.claimed_at<now()-interval '10 minutes';
end;$function$;

ALTER FUNCTION "public"."practice_mail_claim"(p_secret text) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_public_cases()
 RETURNS TABLE(id uuid, title text, situation text, method text, result text, caution text, learning_path text, updated_at timestamp with time zone)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$select * from practice_private.case_feed()$function$;

ALTER FUNCTION "public"."practice_public_cases"() OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "anon=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_save_document(p_id uuid, p_version integer, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.practice_documents; d jsonb; t text; k text; project uuid; project_version integer;
begin
 if auth.uid() is null then raise exception '로그인 후 저장할 수 있습니다.';end if;
 if not exists(select 1 from public.practice_members) then raise exception '실무지원 참여 권한을 요청해 주세요.';end if;
 if jsonb_typeof(p_payload) is distinct from 'object' then raise exception '문서 입력을 확인해 주세요.';end if;
 if exists(select 1 from jsonb_each(p_payload) x where x.key in ('title','kind','organization','department','audience','purpose','source','basis','contact','output','reflection','state') and jsonb_typeof(x.value)<>'string') then raise exception '문서 항목은 문자열이어야 합니다.';end if;
 d=p_payload-'id'-'version'-'updatedAt';k=d->>'kind';t=coalesce(nullif(btrim(d->>'title'),''),'제목 없는 작업');
 if k is null or k not in ('report','press','plan','meeting','notice','result','handover','compare','reply') or length(t)>180 or octet_length(d::text)>500000
 or length(coalesce(d->>'basis',''))>12000 or length(coalesce(d->>'organization',''))>120 or length(coalesce(d->>'department',''))>120 or length(coalesce(d->>'audience',''))>120 or length(coalesce(d->>'contact',''))>250 or length(coalesce(d->>'reflection',''))>5000
 or length(coalesce(d->>'source',''))>30000 or length(coalesce(d->>'output',''))>60000
 or (btrim(coalesce(d->>'source',''))='' and btrim(coalesce(d->>'output',''))='')
 then raise exception '문서 종류와 입력 길이를 확인해 주세요.';end if;
 if d?'checks' and (jsonb_typeof(d->'checks')<>'array' or jsonb_array_length(d->'checks')<>4) then raise exception '검토 항목은 4개여야 합니다.';end if;
 if d?'checks' and exists(select 1 from jsonb_array_elements(d->'checks') x where jsonb_typeof(x)<>'boolean') then raise exception '검토 표시를 확인해 주세요.';end if;
 if d?'brief' and jsonb_typeof(d->'brief')<>'object' then raise exception '작성 답변은 항목별 문자열이어야 합니다.';end if;
 if d?'brief' and exists(select 1 from jsonb_each(d->'brief') x where x.key not in ('goal','background','progress','issue','decision','next') or jsonb_typeof(x.value)<>'string' or length(x.value#>>'{}')>2500) then raise exception '작성 답변은 항목별 2500자 이하로 입력하세요.';end if;

 if d?'schemaVersion' and d->'schemaVersion' not in ('1'::jsonb,'2'::jsonb) then raise exception '지원하지 않는 작업 파일 버전입니다.';end if;
 if d?'rows' then
  if jsonb_typeof(d->'rows')<>'array' then raise exception '표 항목은 목록이어야 합니다.';end if;
  if jsonb_array_length(d->'rows')>40 then raise exception '표 항목은 40개 이하이어야 합니다.';end if;
  if exists(select 1 from jsonb_array_elements(d->'rows') x where jsonb_typeof(x)<>'object') then raise exception '표 항목을 확인해 주세요.';end if;
  if exists(select 1 from jsonb_array_elements(d->'rows') x where jsonb_typeof(x->'id') is distinct from 'string' or length(x->>'id')>100 or jsonb_typeof(x->'done') is distinct from 'boolean' or jsonb_typeof(x->'task') is distinct from 'string' or jsonb_typeof(x->'owner') is distinct from 'string' or jsonb_typeof(x->'due') is distinct from 'string' or jsonb_typeof(x->'note') is distinct from 'string' or length(x->>'task')>700 or length(x->>'owner')>700 or length(x->>'due')>700 or length(x->>'note')>700) then raise exception '표의 각 칸은 700자 이하로 입력하세요.';end if;
 end if;
 if nullif(d->>'projectId','') is not null then
  if jsonb_typeof(d->'projectId')<>'string' or jsonb_typeof(d->'projectSourceVersion') is distinct from 'number' or coalesce(d->>'projectSourceVersion','') !~ '^[1-9][0-9]{0,8}$' then raise exception '연결 업무와 자료 버전을 확인하세요.';end if;
  project=(d->>'projectId')::uuid;project_version=(d->>'projectSourceVersion')::integer;
  if not exists(select 1 from public.practice_projects p where p.id=project and p.owner=auth.uid() and p.version>=project_version) then raise exception '연결 업무에 접근할 수 없습니다.';end if;
 end if;
 d=jsonb_build_object('kind',k,'title',coalesce(d->>'title',''),'organization',left(coalesce(d->>'organization',''),120),'department',left(coalesce(d->>'department',''),120),'audience',left(coalesce(d->>'audience',''),120),'purpose',case when d->>'purpose'='work' then 'work' else 'practice' end,'source',coalesce(d->>'source',''),'basis',left(coalesce(d->>'basis',''),12000),'contact',left(coalesce(d->>'contact',''),250),'output',coalesce(d->>'output',''),'schemaVersion',2,'projectId',project,'projectSourceVersion',project_version,'rows',coalesce(d->'rows','[]'::jsonb),'brief',coalesce(d->'brief','{}'::jsonb),'checks',coalesce(d->'checks','[false,false,false,false]'::jsonb),'reflection',left(coalesce(d->>'reflection',''),5000),'state',case when d->>'state'='complete' then 'complete' else 'draft' end);
 if p_id is null then
  insert into public.practice_documents(owner,title,kind,payload,project_id) values(auth.uid(),t,k,d,project) returning * into r;
 else
  update public.practice_documents set title=t,kind=k,payload=d,project_id=project,version=version+1,updated_at=now()
   where id=p_id and owner=auth.uid() and version=p_version returning * into r;
  if not found then raise exception '작업이 변경되었거나 접근할 수 없습니다. 현재 내용을 파일로 보관한 뒤 최신 작업을 불러오세요.';end if;
 end if;
 return jsonb_build_object('id',r.id,'version',r.version,'updatedAt',r.updated_at);
end;$function$;

ALTER FUNCTION "public"."practice_save_document"(p_id uuid, p_version integer, p_payload jsonb) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]


CREATE OR REPLACE FUNCTION public.practice_save_project(p_id uuid, p_version integer, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.practice_projects;d jsonb;t text;
begin
 if auth.uid() is null or not exists(select 1 from public.practice_members) then raise exception '로그인 후 이용할 수 있습니다.';end if;
 if jsonb_typeof(p_payload) is distinct from 'object' then raise exception '업무 자료를 확인해 주세요.';end if;
 if exists(select 1 from jsonb_each(p_payload) x where x.key in ('title','goal','source','basis','organization','department','purpose') and jsonb_typeof(x.value)<>'string') then raise exception '업무 자료는 문자열이어야 합니다.';end if;
 t=btrim(coalesce(p_payload->>'title',''));
 if length(t) not between 1 and 180 or btrim(coalesce(p_payload->>'source',''))='' or length(coalesce(p_payload->>'source',''))>30000 or length(coalesce(p_payload->>'basis',''))>12000 or length(coalesce(p_payload->>'goal',''))>2500 or length(coalesce(p_payload->>'organization',''))>120 or length(coalesce(p_payload->>'department',''))>120 or octet_length(p_payload::text)>250000 then raise exception '업무 이름·원자료와 입력 길이를 확인해 주세요.';end if;
 d=jsonb_build_object('title',t,'goal',coalesce(p_payload->>'goal',''),'source',p_payload->>'source','basis',coalesce(p_payload->>'basis',''),'organization',coalesce(p_payload->>'organization',''),'department',coalesce(p_payload->>'department',''),'purpose',case when p_payload->>'purpose'='work' then 'work' else 'practice' end,'schemaVersion',2);
 if p_id is null then insert into public.practice_projects(owner,title,payload) values(auth.uid(),t,d) returning * into r;
 else update public.practice_projects set title=t,payload=d,version=version+1,updated_at=now() where id=p_id and owner=auth.uid() and version=p_version returning * into r;
 if not found then raise exception '업무 묶음이 변경되었거나 접근할 수 없습니다. 입력 내용을 복사한 뒤 최신 자료를 다시 여세요.';end if;end if;
 return jsonb_build_object('id',r.id,'version',r.version,'updatedAt',r.updated_at);
end;$function$;

ALTER FUNCTION "public"."practice_save_project"(p_id uuid, p_version integer, p_payload jsonb) OWNER TO "postgres";

-- routine raw ACL: ["postgres=X/postgres", "authenticated=X/postgres", "service_role=X/postgres"]

CREATE TRIGGER feedback_timestamp BEFORE INSERT OR UPDATE ON practice_feedback FOR EACH ROW EXECUTE FUNCTION practice_internal.feedback_timestamp();

ALTER TABLE "public"."practice_feedback" ENABLE TRIGGER "feedback_timestamp";

CREATE TRIGGER feedback_touch_request AFTER INSERT OR UPDATE ON practice_feedback FOR EACH ROW EXECUTE FUNCTION practice_internal.feedback_touch_request();

ALTER TABLE "public"."practice_feedback" ENABLE TRIGGER "feedback_touch_request";

CREATE TRIGGER practice_submission_mail AFTER INSERT ON practice_submissions FOR EACH ROW EXECUTE FUNCTION practice_internal.enqueue_mail();

ALTER TABLE "public"."practice_submissions" ENABLE TRIGGER "practice_submission_mail";

CREATE POLICY "practice_mail_config_server" ON "practice_internal"."mail_config" AS PERMISSIVE FOR SELECT TO "service_role" USING (true);

CREATE POLICY "case_operator_insert" ON "public"."practice_cases" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((EXISTS ( SELECT 1
   FROM practice_educators
  WHERE (practice_educators.user_id = ( SELECT auth.uid() AS uid)))) AND (EXISTS ( SELECT 1
   FROM practice_submissions s
  WHERE ((s.id = practice_cases.submission_id) AND (s.category = 'experience'::text) AND s.consent)))));

CREATE POLICY "case_operator_read" ON "public"."practice_cases" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_educators
  WHERE (practice_educators.user_id = ( SELECT auth.uid() AS uid)))));

CREATE POLICY "case_operator_update" ON "public"."practice_cases" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_educators
  WHERE (practice_educators.user_id = ( SELECT auth.uid() AS uid))))) WITH CHECK (((EXISTS ( SELECT 1
   FROM practice_educators
  WHERE (practice_educators.user_id = ( SELECT auth.uid() AS uid)))) AND ((NOT published) OR (EXISTS ( SELECT 1
   FROM practice_submissions s
  WHERE ((s.id = practice_cases.submission_id) AND (s.category = 'experience'::text) AND s.consent))))));

CREATE POLICY "practice_cms_draft_admin" ON "public"."practice_cms_draft" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_educators e
  WHERE (e.user_id = ( SELECT auth.uid() AS uid)))));

CREATE POLICY "practice_cms_history_admin" ON "public"."practice_cms_history" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_educators e
  WHERE (e.user_id = ( SELECT auth.uid() AS uid)))));

CREATE POLICY "practice_cms_public_admin" ON "public"."practice_cms_public" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_educators e
  WHERE (e.user_id = ( SELECT auth.uid() AS uid)))));

CREATE POLICY "practice_document_insert" ON "public"."practice_documents" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members))));

CREATE POLICY "practice_document_read" ON "public"."practice_documents" AS PERMISSIVE FOR SELECT TO "authenticated" USING (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members))));

CREATE POLICY "practice_document_update" ON "public"."practice_documents" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members)))) WITH CHECK (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members))));

CREATE POLICY "practice_educator_self" ON "public"."practice_educators" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((user_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "feedback_insert" ON "public"."practice_feedback" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM (practice_submissions s
     JOIN practice_replies r ON ((r.submission_id = s.id)))
  WHERE ((s.id = practice_feedback.submission_id) AND (s.owner = ( SELECT auth.uid() AS uid)) AND (s.category = 'request'::text) AND (length(TRIM(BOTH FROM r.answer)) > 0) AND (r.updated_at = practice_feedback.answer_updated_at)))));

CREATE POLICY "feedback_read" ON "public"."practice_feedback" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_submissions s
  WHERE ((s.id = practice_feedback.submission_id) AND ((s.owner = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
           FROM practice_educators
          WHERE (practice_educators.user_id = ( SELECT auth.uid() AS uid)))))))));

CREATE POLICY "feedback_update" ON "public"."practice_feedback" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_submissions s
  WHERE ((s.id = practice_feedback.submission_id) AND (s.owner = ( SELECT auth.uid() AS uid)))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM (practice_submissions s
     JOIN practice_replies r ON ((r.submission_id = s.id)))
  WHERE ((s.id = practice_feedback.submission_id) AND (s.owner = ( SELECT auth.uid() AS uid)) AND (s.category = 'request'::text) AND (length(TRIM(BOTH FROM r.answer)) > 0) AND (r.updated_at = practice_feedback.answer_updated_at)))));

CREATE POLICY "practice_mail_educator_read" ON "public"."practice_mail_jobs" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_educators
  WHERE (practice_educators.user_id = ( SELECT auth.uid() AS uid)))));

CREATE POLICY "practice_member_self" ON "public"."practice_members" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((user_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "practice_verified_join" ON "public"."practice_members" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT practice_internal.email_confirmed() AS email_confirmed)));

CREATE POLICY "practice_project_insert" ON "public"."practice_projects" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members))));

CREATE POLICY "practice_project_read" ON "public"."practice_projects" AS PERMISSIVE FOR SELECT TO "authenticated" USING (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members))));

CREATE POLICY "practice_project_update" ON "public"."practice_projects" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members)))) WITH CHECK (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members))));

CREATE POLICY "practice_reply_insert" ON "public"."practice_replies" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM practice_educators)));

CREATE POLICY "practice_reply_read" ON "public"."practice_replies" AS PERMISSIVE FOR SELECT TO "authenticated" USING (((EXISTS ( SELECT 1
   FROM practice_members)) AND ((EXISTS ( SELECT 1
   FROM practice_educators)) OR (EXISTS ( SELECT 1
   FROM practice_submissions s
  WHERE ((s.id = practice_replies.submission_id) AND (s.owner = ( SELECT auth.uid() AS uid))))))));

CREATE POLICY "practice_reply_update" ON "public"."practice_replies" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM practice_educators))) WITH CHECK ((EXISTS ( SELECT 1
   FROM practice_educators)));

CREATE POLICY "practice_submission_insert" ON "public"."practice_submissions" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members)) AND ((document_id IS NULL) OR (EXISTS ( SELECT 1
   FROM practice_documents d
  WHERE ((d.id = practice_submissions.document_id) AND (d.owner = ( SELECT auth.uid() AS uid))))))));

CREATE POLICY "practice_submission_read" ON "public"."practice_submissions" AS PERMISSIVE FOR SELECT TO "authenticated" USING (((EXISTS ( SELECT 1
   FROM practice_members)) AND ((owner = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
   FROM practice_educators)))));

CREATE POLICY "practice_submission_withdraw" ON "public"."practice_submissions" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members)))) WITH CHECK (((owner = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM practice_members)) AND (consent = false)));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "practice_internal"."mail_config" TO "postgres";

GRANT SELECT ON TABLE "practice_internal"."mail_config" TO "service_role";

GRANT INSERT, SELECT, UPDATE ON TABLE "public"."practice_cases" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cases" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cases" TO "service_role";

GRANT SELECT ON TABLE "public"."practice_cms_draft" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cms_draft" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cms_draft" TO "service_role";

GRANT SELECT ON TABLE "public"."practice_cms_history" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cms_history" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cms_history" TO "service_role";

GRANT SELECT ON TABLE "public"."practice_cms_public" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cms_public" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_cms_public" TO "service_role";

GRANT INSERT, SELECT, UPDATE ON TABLE "public"."practice_documents" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_documents" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_documents" TO "service_role";

GRANT SELECT ON TABLE "public"."practice_educators" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_educators" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_educators" TO "service_role";

GRANT SELECT ON TABLE "public"."practice_feedback" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_feedback" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_feedback" TO "service_role";

GRANT SELECT ON TABLE "public"."practice_mail_jobs" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_mail_jobs" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_mail_jobs" TO "service_role";

GRANT INSERT, SELECT ON TABLE "public"."practice_members" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_members" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_members" TO "service_role";

GRANT INSERT, SELECT, UPDATE ON TABLE "public"."practice_projects" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_projects" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_projects" TO "service_role";

GRANT INSERT, SELECT, UPDATE ON TABLE "public"."practice_replies" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_replies" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_replies" TO "service_role";

GRANT INSERT, SELECT ON TABLE "public"."practice_submissions" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_submissions" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."practice_submissions" TO "service_role";

GRANT EXECUTE ON FUNCTION "practice_internal"."dispatch_mail"() TO "postgres";

GRANT EXECUTE ON FUNCTION "practice_internal"."email_confirmed"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "practice_internal"."email_confirmed"() TO "postgres";

GRANT EXECUTE ON FUNCTION "practice_internal"."enqueue_mail"() TO "postgres";

GRANT EXECUTE ON FUNCTION "practice_internal"."feedback_timestamp"() TO "postgres";

GRANT EXECUTE ON FUNCTION "practice_internal"."feedback_touch_request"() TO "postgres";

GRANT EXECUTE ON FUNCTION "practice_private"."case_feed"() TO "anon";

GRANT EXECUTE ON FUNCTION "practice_private"."case_feed"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "practice_private"."case_feed"() TO "postgres";

GRANT EXECUTE ON FUNCTION "practice_private"."cms_published"() TO "anon";

GRANT EXECUTE ON FUNCTION "practice_private"."cms_published"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "practice_private"."cms_published"() TO "postgres";

GRANT EXECUTE ON FUNCTION "practice_private"."cms_save"(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "practice_private"."cms_save"(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_cms_published"() TO "anon";

GRANT EXECUTE ON FUNCTION "public"."practice_cms_published"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."practice_cms_published"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_cms_published"() TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."practice_cms_save"(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."practice_cms_save"(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_cms_save"(p_payload jsonb, p_expected_version bigint, p_publish boolean, p_note text) TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."practice_join"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."practice_join"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_join"() TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."practice_mail_authorize"(p_secret text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_mail_authorize"(p_secret text) TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."practice_mail_claim"(p_secret text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_mail_claim"(p_secret text) TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."practice_public_cases"() TO "anon";

GRANT EXECUTE ON FUNCTION "public"."practice_public_cases"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."practice_public_cases"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_public_cases"() TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."practice_save_document"(p_id uuid, p_version integer, p_payload jsonb) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."practice_save_document"(p_id uuid, p_version integer, p_payload jsonb) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_save_document"(p_id uuid, p_version integer, p_payload jsonb) TO "service_role";

GRANT EXECUTE ON FUNCTION "public"."practice_save_project"(p_id uuid, p_version integer, p_payload jsonb) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."practice_save_project"(p_id uuid, p_version integer, p_payload jsonb) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."practice_save_project"(p_id uuid, p_version integer, p_payload jsonb) TO "service_role";

GRANT USAGE ON SCHEMA "practice_internal" TO "authenticated";

GRANT CREATE, USAGE ON SCHEMA "practice_internal" TO "postgres";

GRANT USAGE ON SCHEMA "practice_internal" TO "service_role";

GRANT USAGE ON SCHEMA "practice_private" TO "anon";

GRANT USAGE ON SCHEMA "practice_private" TO "authenticated";

GRANT CREATE, USAGE ON SCHEMA "practice_private" TO "postgres";
