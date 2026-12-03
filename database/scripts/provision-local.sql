\set ON_ERROR_STOP on
-- Run once through psql, connected locally as a qualified administrator.
-- Refuse to adopt any pre-existing database or role, even if it shares our naming convention.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_database WHERE datname IN ('novaerp_dev','novaerp_test','novaerp_shadow'))
     OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname IN ('novaerp_migrate','novaerp_runtime','novaerp_test_runtime')) THEN
    RAISE EXCEPTION 'NovaERP objects already exist. Review ownership and grants manually.';
  END IF;
END;
$$;

CREATE ROLE novaerp_migrate LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEROLE NOCREATEDB NOINHERIT;
CREATE ROLE novaerp_runtime LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEROLE NOCREATEDB NOINHERIT;
CREATE ROLE novaerp_test_runtime LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEROLE NOCREATEDB NOINHERIT;
CREATE DATABASE novaerp_dev OWNER novaerp_migrate TEMPLATE template0;
CREATE DATABASE novaerp_test OWNER novaerp_migrate TEMPLATE template0;
CREATE DATABASE novaerp_shadow OWNER novaerp_migrate TEMPLATE template0;
REVOKE ALL ON DATABASE novaerp_dev, novaerp_test, novaerp_shadow FROM PUBLIC;
GRANT CONNECT ON DATABASE novaerp_dev TO novaerp_runtime;
GRANT CONNECT ON DATABASE novaerp_test TO novaerp_test_runtime;

\connect novaerp_dev
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO novaerp_runtime;

\connect novaerp_test
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO novaerp_test_runtime;

\connect novaerp_shadow
REVOKE ALL ON SCHEMA public FROM PUBLIC;
