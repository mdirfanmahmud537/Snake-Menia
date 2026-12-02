-- Snake Menia Premium — auth-trigger test harness (tests/db/setup_auth_test.sql)
-- Test-only. Extends the simulated auth.users table from setup_test_db.sql
-- with the column the real Supabase auth.users table has that
-- handle_new_user() reads: raw_user_meta_data (jsonb, user-controlled
-- signup metadata — the trigger must NEVER take a role from it).
-- Run AFTER setup_test_db.sql + migrations 001-004, BEFORE 005_auth.sql.
-- Idempotent: ADD COLUMN IF NOT EXISTS.
alter table auth.users add column if not exists raw_user_meta_data jsonb;
