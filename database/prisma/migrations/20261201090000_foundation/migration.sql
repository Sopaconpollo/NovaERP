BEGIN;

DO $$
BEGIN
  IF current_user <> 'novaerp_migrate' THEN
    RAISE EXCEPTION 'Apply this migration as novaerp_migrate';
  END IF;
END;
$$;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "identity_status" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "membership_role" AS ENUM ('OWNER', 'ADMIN', 'OPERATOR', 'ACCOUNTANT', 'VIEWER');

-- CreateEnum
CREATE TYPE "actor_type" AS ENUM ('USER', 'SYSTEM');

-- CreateTable
CREATE TABLE "companies" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "status" "identity_status" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "status" "identity_status" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "memberships" (
    "company_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role" "membership_role" NOT NULL,
    "status" "identity_status" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "memberships_pkey" PRIMARY KEY ("company_id","user_id")
);

-- CreateTable
CREATE TABLE "audit_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "company_id" UUID NOT NULL,
    "actor_user_id" UUID,
    "actor_type" "actor_type" NOT NULL,
    "action" VARCHAR(80) NOT NULL,
    "entity_type" VARCHAR(80) NOT NULL,
    "entity_id" UUID,
    "request_id" UUID,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "memberships_user_id_idx" ON "memberships"("user_id");

-- CreateIndex
CREATE INDEX "audit_events_company_id_occurred_at_id_idx" ON "audit_events"("company_id", "occurred_at", "id");

-- CreateIndex
CREATE INDEX "audit_events_company_id_actor_user_id_idx" ON "audit_events"("company_id", "actor_user_id");

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_company_id_actor_user_id_fkey" FOREIGN KEY ("company_id", "actor_user_id") REFERENCES "memberships"("company_id", "user_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE public.users
  ADD CONSTRAINT users_email_normalized CHECK (email <> '' AND email = lower(regexp_replace(email, '^[[:space:]]+|[[:space:]]+$', '', 'g')));
CREATE FUNCTION public.normalize_novaerp_email() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  NEW.email := lower(regexp_replace(NEW.email, '^[[:space:]]+|[[:space:]]+$', '', 'g'));
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.normalize_novaerp_email() FROM PUBLIC;
CREATE TRIGGER users_normalize_email BEFORE INSERT OR UPDATE OF email ON public.users
FOR EACH ROW EXECUTE FUNCTION public.normalize_novaerp_email();

ALTER TABLE public.audit_events ADD CONSTRAINT audit_actor_consistent CHECK (
  (actor_type = 'USER' AND actor_user_id IS NOT NULL) OR
  (actor_type = 'SYSTEM' AND actor_user_id IS NULL)
);

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies FORCE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users FORCE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships FORCE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events FORCE ROW LEVEL SECURITY;

CREATE POLICY companies_migration_owner ON public.companies TO novaerp_migrate USING (true) WITH CHECK (true);
CREATE POLICY users_migration_owner ON public.users TO novaerp_migrate USING (true) WITH CHECK (true);
CREATE POLICY memberships_migration_owner ON public.memberships TO novaerp_migrate USING (true) WITH CHECK (true);
CREATE POLICY audit_migration_owner ON public.audit_events TO novaerp_migrate USING (true) WITH CHECK (true);

CREATE POLICY companies_tenant_select ON public.companies FOR SELECT
TO novaerp_runtime, novaerp_test_runtime USING (id::text = current_setting('novaerp.company_id', true));
CREATE POLICY memberships_tenant_select ON public.memberships FOR SELECT
TO novaerp_runtime, novaerp_test_runtime USING (company_id::text = current_setting('novaerp.company_id', true));
CREATE POLICY users_self_select ON public.users FOR SELECT TO novaerp_runtime, novaerp_test_runtime
USING (
  id::text = current_setting('novaerp.actor_id', true) AND EXISTS (
    SELECT 1 FROM public.memberships AS m
    WHERE m.user_id = users.id AND m.company_id::text = current_setting('novaerp.company_id', true)
  )
);
CREATE POLICY audit_tenant_select ON public.audit_events FOR SELECT
TO novaerp_runtime, novaerp_test_runtime USING (company_id::text = current_setting('novaerp.company_id', true));
CREATE POLICY audit_tenant_insert ON public.audit_events FOR INSERT TO novaerp_runtime, novaerp_test_runtime
WITH CHECK (
  company_id::text = current_setting('novaerp.company_id', true)
  AND actor_type::text = current_setting('novaerp.actor_type', true)
  AND (
    (actor_type = 'SYSTEM' AND current_setting('novaerp.actor_id', true) = '')
    OR (actor_type = 'USER' AND actor_user_id::text = current_setting('novaerp.actor_id', true))
  )
  AND request_id::text IS NOT DISTINCT FROM NULLIF(current_setting('novaerp.request_id', true), '')
);
-- UPDATE and DELETE deliberately have neither a runtime policy nor a grant.
REVOKE ALL ON TABLE public.companies, public.users, public.memberships, public.audit_events
FROM PUBLIC, novaerp_runtime, novaerp_test_runtime;
GRANT SELECT ON TABLE public.companies, public.memberships, public.audit_events
TO novaerp_runtime, novaerp_test_runtime;
GRANT SELECT (id, status) ON TABLE public.users TO novaerp_runtime, novaerp_test_runtime;
GRANT INSERT ON TABLE public.audit_events TO novaerp_runtime, novaerp_test_runtime;

COMMIT;
