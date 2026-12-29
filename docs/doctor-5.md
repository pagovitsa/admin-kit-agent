# Project Doctor · 0.5.0 doctor.5

The plugin manifests report version `0.5.0`. Use the separate build marker to distinguish projects generated at different points during development. A newly generated focused project reports `doctor.5`.

## Verify a project

From the repository root, point the external Doctor at the generated application. It reads source files without importing the project or installing its dependencies.

```sh
node admin-kit-agent/scripts/doctor.mjs ../my-admin
```

Check `ok`, `build`, `doctorBuild`, `capabilities` and `findings`. An error sets exit status 1. A warning can coexist with a successful exit. Review the affected files and keep a copy of local changes before migrating older project helpers.

| Scenario | Expected behavior |
| --- | --- |
| The dashboard looks up a saved key in a dynamically imported module | Both rename commands stop before writing and identify the source location. |
| A component exports an interface or a helper function | An edit that removes the public export is rejected. |
| A preview uses a missing component or an interface as a value | Doctor reports the file and sync stops before publishing the index. Wildcard re-exports may require a separate type check. |
| A referenced kit module disappears | The report identifies the missing module and the importing file. |
| The project version is malformed | Kit discovery and both diagnostics reject the marker. |
| App code imports project notes | A warning points at the source file. Move only the intended public value to application configuration. |
| A palette changes | Generated SVG and ICO assets follow the theme. Each custom icon is preserved. |

## Reproduce the widget test

Run this in a disposable working directory with Node 24. The script creates a fresh project under the current directory and retains the logs. It uses npm's local cache by default. Append `--online` for a first install.

```sh
node /path/to/admin-kit-agent/docs/check-widget-rename.mjs /path/to/admin-kit-agent/admin-kit-agent
```

The test builds a dashboard with a metric of 57. It checks the rendered HTML, runs both rename commands and verifies either that the unsafe operation was rejected without changes or that the original saved key still renders 57. It returns 0 for success, 1 for a regression and 2 for a setup or execution error.

## Try it with an assistant

1. Ask for a new focused hotel admin with Bookings, Rooms and an Arrivals metric. Request populated and empty previews.
2. Ask the assistant to show the rename dry run. Have it preserve the stored key using an explicit named import and widget map.
3. Request an increment button, a reset button and a different palette. Verify both the counter and the icon.
4. Ask for a read-only diagnosis before requesting a repair. In the generated app run `npm run check` and exercise the relevant pages in a browser.

Project Doctor recognizes static source patterns and literal module paths. Use the TypeScript compiler and browser tests to verify computed imports, indirect exports and how the application behaves. [Component QA guide](../admin-kit-agent/qa/README.md)
