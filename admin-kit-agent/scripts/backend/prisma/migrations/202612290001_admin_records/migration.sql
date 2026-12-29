-- Single-workspace data. The server verifies each Supabase user before any query.
CREATE SCHEMA IF NOT EXISTS "admin_kit";
REVOKE ALL ON SCHEMA "admin_kit" FROM PUBLIC;
CREATE TABLE "admin_kit"."AdminRecord" (
  "id" UUID PRIMARY KEY,
  "section" VARCHAR(100) NOT NULL,
  "data" JSONB NOT NULL CHECK (jsonb_typeof("data") = 'object'),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "AdminRecord_section_createdAt_id_idx"
  ON "admin_kit"."AdminRecord" ("section", "createdAt", "id");
ALTER TABLE "admin_kit"."AdminRecord" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "admin_kit"."AdminRecord" FROM PUBLIC;
-- Give access only to a dedicated non-login role. Grant membership to the server login separately.
CREATE ROLE admin_kit_runtime NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA "admin_kit" TO admin_kit_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON "admin_kit"."AdminRecord" TO admin_kit_runtime;
CREATE POLICY "server_only" ON "admin_kit"."AdminRecord"
  FOR ALL TO admin_kit_runtime USING (true) WITH CHECK (true);
