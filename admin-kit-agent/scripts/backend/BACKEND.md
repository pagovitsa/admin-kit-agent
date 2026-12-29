# Supabase Auth and Prisma

This is a single shared workspace. All authorized users see all managed sections. Use separate deployments and databases for unrelated customers. Static pages, sample rows, labels, metadata and client bundles remain public. Never put private data in a brief. The sign-in screen controls the interface. Server checks protect the managed API. A custom page or endpoint needs its own server authorization.

## Create a local app

From the repository root, use Node 24 and npm.

```sh
node admin-kit-agent/scripts/scaffold.mjs my-admin --brief admin-kit-agent/tests/fixtures/crud.json
cd my-admin
npm ci
npm run format
npm run check
```

With a packaged plugin, replace `admin-kit-agent` with its directory. No account or running database is needed for these checks. Installation generates the Prisma client. After a dependency install with scripts disabled, run `npm run db:generate` separately. No installation step runs migrations.

## Connect a dedicated development project

1. Enable email and password sign-in in Supabase. Use a test user. Set **app_metadata.admin_kit_role** in a trusted server-side admin operation. Never grant a role through user-editable metadata. Missing or unknown roles are denied.
2. Copy `.env.example` to an ignored `.env.local`. Set the project URL and publishable key. These two public values are embedded at build time. Keep service keys out of the app. Use a dedicated migration login with permission to create the schema and group role for `DIRECT_URL`. Use a separate, restricted login for `DATABASE_URL`. Use TLS for remote connections.
3. Review the migration in `prisma/migrations`. Use a fresh database and confirm that the schema and role names are free. Back up before modifying existing data. Run `npm run db:deploy` only against your intended target. This creates a private schema, an indexed table with RLS and the group role `admin_kit_runtime`. Grant that role to your server login only, e.g. `GRANT admin_kit_runtime TO my_server_login`. Use an inheriting login without ownership, superuser or BYPASSRLS. Verify that other clients cannot read the table. Do not expose the schema through the Supabase Data API.
4. Remove migration credentials from the runtime. Restart the dev server with `npm run dev` or rebuild after configuring the public variables. Log in using the test user. The browser session is held in memory. Reloading requires sign-in.
5. Before production, test role changes, backups, TLS, logging and rate limits on staging. Revoke the server login's group membership to stop data access during rollback. Restore the earlier application and use forward migrations to recover data.

## Contract

Use `"backend": "supabase-prisma"` in the focused brief and `"crud": true` only on managed sections. Each needs 1–64 explicitly typed text or number fields, empty rows and no external endpoint. Add another managed section with `npm run admin -- page section.json`. All records share an indexed table and are partitioned by section slug in each query. Plan a data migration before changing field names, types or slugs.

| API operation | Minimum role |
| --- | --- |
| GET /api/admin and GET /api/admin/{section} or /{section}/{id} | viewer |
| POST /api/admin/{section} and PATCH /api/admin/{section}/{id} | editor |
| DELETE /api/admin/{section}/{id} | admin |

Send a Supabase user access token as a Bearer token. The server verifies it on each request. POST accepts the complete field object. PATCH accepts a non-empty subset. The body limit is 64 KiB. Text is trimmed and limited to 500 characters. Lists accept `?page=1&limit=20` with a maximum limit of 100 and offset of 100000. Results contain `items`, `page`, `limit` and `hasMore`. Each item has `id` and `data`. Unmanaged `endpoint` sections retain the existing GET-array contract and are outside this authorization layer.
