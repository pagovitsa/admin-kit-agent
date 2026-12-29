# Project Doctor · 0.5.0 doctor.6

Start at the repository root with Node 24 and npm. For a first installation follow [Build with prompts](../README.md#build-with-prompts). For existing apps the plugin and the generated scripts have separate lifecycles.

## Upgrade an existing marketplace

Codex and Claude Code display plugin version `0.5.0` for several development builds. A marketplace name already pointing to a different directory can prevent an update. In Codex a subsequent install may still resolve the old source. Stop on any error.

1. Inspect `codex plugin marketplace list` or `claude plugin marketplace list` and the installed plugin list. Check the owner, path and other entries. Keep the old source for rollback.
2. Create a fresh local snapshot in an unused directory outside the repository. Keep the directory after installation.

```sh
node admin-kit-agent/scripts/prepare-marketplace.mjs ../bcoders-0.5.0-doctor6 --both
```

3. Run only the block for your tool. The removal steps apply to a dedicated local marketplace containing only Admin Kit. If the marketplace is shared, preserve the registration and update the package at its existing source with the marketplace owner. Skip removal when there is no previous installation.

**Codex**

```sh
codex plugin remove admin-kit@bcoders
codex plugin marketplace remove bcoders
codex plugin marketplace add "$PWD/../bcoders-0.5.0-doctor6"
codex plugin add admin-kit@bcoders
```

**Claude Code**

```sh
claude plugin uninstall admin-kit@admin-kit-local --keep-data
claude plugin marketplace remove admin-kit-local
claude plugin install admin-kit --marketplace "$PWD/../bcoders-0.5.0-doctor6/admin-kit-agent"
```

4. Start a fresh session in an empty directory. Ask the installed admin-builder to create a focused project for a small stockroom with an inventory table and sample rows. In the new app run `npm run --silent doctor`. Confirm that `build` and `doctorBuild` both equal `doctor.6`. The INSTALL warning is expected before `npm ci`. Run `npm ci`, `npm run format` and `npm run check`. If an upgrade fails, register the saved snapshot again and verify its build.

## Check an existing application

From the repository root run `node admin-kit-agent/scripts/doctor.mjs ../my-admin`. The external command reads project files without executing the project's scripts. Look at `build` for the project version and `doctorBuild` for the diagnostic tool version. A fresh plugin does not overwrite scripts, components or data in existing projects. Back up changes and review the helper and test differences against a fresh project before migrating.

| Issue | What to do |
| --- | --- |
| Rename preflight returns a blocked widget key | Use a named import and an explicit map such as `{ SalesCard: RevenueCard }`. Keep the old saved key. Repeat the dry run and check the rendered metric. |
| A component edit would drop a public export | Keep the external API or plan a separate migration of its consumers. After installation, the local edit command also checks syntax and exports with TypeScript before it writes. |
| PREVIEW_TYPE_IMPORT, PREVIEW_EXPORT or PREVIEW_DEFAULT | Import components as values and props as types. Export a preview function. Use `Partial<Stock.Props>` as a type and render `<Stock.Card />`. |
| PREVIEW_UNVERIFIED | Review the indirect export or computed import and run TypeScript. Static diagnostics cannot resolve every expression. |
| MISSING_MODULE or LAYOUT | Check the named file and the importing source. Restore the module or update the reference after an intentional move. |
| MISSING_ICON | Restore the named stock asset under `scripts/icons` from the same build. Preserve customized assets in `src/app`. |

## Verify a release candidate

The [release workflow](../.github/workflows/release-checks.yml) tests the plugin and a newly generated reference application on Node 20.19 and 24.12. The Node 24 job also exercises the saved-key regression and the browser suites. Run these commands locally from the repository root for the package and regression checks.

```sh
node admin-kit-agent/scripts/verify.mjs --strict --require-source
node docs/check-widget-rename.mjs admin-kit-agent .. --online
```

The regression creates a disposable project and keeps its logs. It verifies a metric of 57 before requesting a rename through a typed dynamic import. It expects either a refusal with unchanged files or the original saved key still rendering 57. See the [browser QA guide](../admin-kit-agent/qa/README.md) for the application and preview suites.
